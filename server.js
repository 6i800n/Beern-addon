#!/usr/bin/env node
/**
 * Nuvio Latam Repack — self-host server (Render-ready, zero dependencies).
 *
 * Serves the plugin manifest and the provider scripts that Nuvio downloads
 * from your own URL instead of raw.githubusercontent.com:
 *
 *   GET /                    Landing page (install URL + provider inventory)
 *   GET /manifest.json       Effective manifest (env overrides applied)
 *   GET /manifest            Same as /manifest.json
 *   GET /manifest.orig.json  Original manifest as committed (debugging)
 *   GET /providers/<id>.js   Provider script (whitelisted, gzipped, cached)
 *   GET /providers.json      JSON inventory of providers (debugging)
 *   GET /healthz             Render health check
 *
 * Environment variables:
 *   PORT               Port to listen on (Render injects this; default 3000)
 *   BASE_URL           Public base URL, e.g. https://myapp.onrender.com
 *                      (otherwise derived from X-Forwarded-* / Host headers)
 *   PLUGIN_NAME        Override the plugin name shown in the manifest
 *   DISABLED_PROVIDERS Comma-separated scraper ids to force-disable
 *   ENABLED_PROVIDERS  Comma-separated scraper ids; if set, ONLY these are enabled
 *   LOG_REQUESTS       Set to "0" to silence request logging
 */

'use strict';

const http = require('http');
const fs = require('fs');
const path = require('path');
const zlib = require('zlib');
const crypto = require('crypto');

const ROOT = __dirname;
const PROVIDERS_DIR = path.join(ROOT, 'providers');
const MANIFEST_PATH = path.join(ROOT, 'manifest.json');
const PORT = parseInt(process.env.PORT, 10) || 3000;
const HOST = process.env.HOST || '0.0.0.0';
const BASE_URL_ENV = (process.env.BASE_URL || '').replace(/\/+$/, '');
const PLUGIN_NAME_ENV = process.env.PLUGIN_NAME || '';
const LOG_REQUESTS = process.env.LOG_REQUESTS !== '0';
const STARTED_AT = Date.now();

// ---------------------------------------------------------------------------
// Load the manifest and build the provider whitelist.
// Only files listed here can ever be served — this is the path-traversal guard.
// ---------------------------------------------------------------------------
let baseManifest;
try {
  baseManifest = JSON.parse(fs.readFileSync(MANIFEST_PATH, 'utf8'));
} catch (err) {
  console.error('[fatal] Cannot read manifest.json: ' + err.message);
  process.exit(1);
}

const providerWhitelist = new Map(); // basename -> { absPath, scraperId }
for (const scraper of baseManifest.scrapers || []) {
  const filename = String(scraper.filename || '');
  if (!filename.startsWith('providers/') || filename.includes('..')) continue;
  const abs = path.join(ROOT, filename);
  if (!fs.existsSync(abs)) {
    console.warn('[warn] Manifest references missing file: ' + filename);
    continue;
  }
  providerWhitelist.set(path.basename(filename), { absPath: abs, scraperId: scraper.id });
}

const originalManifestRaw = fs.readFileSync(MANIFEST_PATH, 'utf8');

// ---------------------------------------------------------------------------
// Effective manifest: apply env overrides (enabled/disabled providers, name).
// ---------------------------------------------------------------------------
function listFromEnv(name) {
  const raw = process.env[name];
  if (!raw) return null;
  return raw.split(',').map((s) => s.trim().toLowerCase()).filter(Boolean);
}

const DISABLED = new Set(listFromEnv('DISABLED_PROVIDERS') || []);
const ENABLED_ONLY = listFromEnv('ENABLED_PROVIDERS');

function buildManifestProto() {
  const manifest = JSON.parse(JSON.stringify(baseManifest));
  if (PLUGIN_NAME_ENV) manifest.name = PLUGIN_NAME_ENV;
  for (const scraper of manifest.scrapers || []) {
    const id = String(scraper.id || '').toLowerCase();
    if (ENABLED_ONLY) scraper.enabled = ENABLED_ONLY.includes(id);
    if (DISABLED.has(id)) scraper.enabled = false;
  }
  manifest.enabledScrapers = (manifest.scrapers || []).filter((s) => s.enabled !== false).length;
  return manifest;
}

const manifestJsonCache = JSON.stringify(buildManifestProto());

// ---------------------------------------------------------------------------
// Pre-gzipped bodies for manifest + providers (computed lazily, kept in RAM).
// Total provider payload is ~5 MB raw / ~1 MB gzipped, fine on a free instance.
// ---------------------------------------------------------------------------
const gzipCache = new Map(); // key -> Buffer

function gzipFor(key, raw) {
  let buf = gzipCache.get(key);
  if (!buf) {
    buf = zlib.gzipSync(raw, { level: 6 });
    gzipCache.set(key, buf);
  }
  return buf;
}

const manifestEtag = '"' + crypto.createHash('sha1').update(manifestJsonCache).digest('hex').slice(0, 20) + '"';

// Per-provider ETags computed at boot (files do not change at runtime).
const providerMeta = new Map(); // basename -> { etag, size }
for (const [basename, entry] of providerWhitelist) {
  const raw = fs.readFileSync(entry.absPath);
  providerMeta.set(basename, {
    etag: '"' + crypto.createHash('sha1').update(raw).digest('hex').slice(0, 20) + '"',
    size: raw.length,
  });
}

// ---------------------------------------------------------------------------
// Helpers
// ---------------------------------------------------------------------------
function baseUrl(req) {
  if (BASE_URL_ENV) return BASE_URL_ENV;
  const proto = String(req.headers['x-forwarded-proto'] || '').split(',')[0].trim()
    || (req.socket.encrypted ? 'https' : 'http');
  const host = String(req.headers['x-forwarded-host'] || req.headers.host || 'localhost');
  return proto + '://' + host;
}

function wantsGzip(req) {
  const enc = String(req.headers['accept-encoding'] || '');
  return /\bgzip\b/.test(enc);
}

function isConditionalGetHit(req, etag) {
  const inm = String(req.headers['if-none-match'] || '');
  return inm.split(',').map((s) => s.trim()).includes(etag);
}

function send(req, res, status, headers, body) {
  // HEAD requests get headers only.
  const isHead = req.method === 'HEAD';
  res.writeHead(status, headers);
  res.end(isHead ? undefined : body);
}

function sendJson(req, res, status, obj, extraHeaders) {
  const body = JSON.stringify(obj);
  send(req, res, status, {
    'Content-Type': 'application/json; charset=utf-8',
    'Content-Length': Buffer.byteLength(body),
    'Access-Control-Allow-Origin': '*',
    ...extraHeaders,
  }, body);
}

let requestsServed = 0;
function log(req, res, ms) {
  if (!LOG_REQUESTS) return;
  requestsServed += 1;
  const ua = String(req.headers['user-agent'] || '-').slice(0, 40);
  console.log(`${new Date().toISOString()} ${req.method} ${req.url} -> ${res.statusCode} ${ms}ms [${ua}]`);
}

// ---------------------------------------------------------------------------
// Landing page (responsive single-file HTML, data injected server-side)
// ---------------------------------------------------------------------------
function escapeHtml(s) {
  return String(s).replace(/[&<>"']/g, (c) => (
    { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]
  ));
}

function buildLandingPage(base, manifest) {
  const scrapers = manifest.scrapers || [];
  const enabled = scrapers.filter((s) => s.enabled !== false);
  const rows = scrapers.map((s) => {
    const on = s.enabled !== false;
    return {
      id: s.id, name: s.name || s.id, types: (s.supportedTypes || []).join(', '),
      author: s.author || '', desc: s.description || '', on,
    };
  });
  const installUrl = base + '/manifest.json';
  const data = {
    name: manifest.name,
    version: manifest.version,
    total: scrapers.length,
    enabledCount: enabled.length,
    installUrl,
    rows,
  };

  const page = `<!DOCTYPE html>
<html lang="en">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>${escapeHtml(data.name)} — self-hosted plugin</title>
<style>
  :root { color-scheme: dark; }
  * { box-sizing: border-box; }
  body {
    margin: 0; padding: clamp(1rem, 3vw, 2.5rem);
    font-family: ui-sans-serif, system-ui, -apple-system, "Segoe UI", Roboto, sans-serif;
    background: #0d1117; color: #e6edf3; line-height: 1.55;
  }
  main { max-width: 60rem; margin: 0 auto; }
  h1 { font-size: clamp(1.5rem, 5vw, 2.25rem); margin: 0 0 .25rem; }
  .sub { color: #8b949e; margin-bottom: 1.5rem; }
  .card {
    background: #161b22; border: 1px solid #30363d; border-radius: 12px;
    padding: clamp(1rem, 2.5vw, 1.5rem); margin-bottom: 1.25rem;
  }
  .installbox { display: flex; gap: .5rem; flex-wrap: wrap; }
  .installbox input {
    flex: 1 1 18rem; min-width: 0; font-size: clamp(.85rem, 2.5vw, 1rem);
    background: #0d1117; color: #58a6ff; border: 1px solid #30363d; border-radius: 8px;
    padding: .65rem .8rem; font-family: ui-monospace, monospace;
  }
  button {
    background: #238636; color: #fff; border: 0; border-radius: 8px;
    padding: .65rem 1.1rem; font-size: clamp(.85rem, 2.5vw, 1rem); cursor: pointer;
  }
  button:hover { background: #2ea043; }
  button:active { transform: scale(.98); }
  .stats { display: flex; gap: 1.25rem; flex-wrap: wrap; margin-top: .75rem; color: #8b949e; }
  .stats b { color: #e6edf3; }
  input.search {
    width: 100%; background: #0d1117; color: #e6edf3; border: 1px solid #30363d;
    border-radius: 8px; padding: .6rem .8rem; font-size: clamp(.85rem, 2.5vw, 1rem);
    margin-bottom: .75rem;
  }
  .tblwrap { overflow-x: auto; }
  table { border-collapse: collapse; width: 100%; font-size: clamp(.8rem, 2.2vw, .92rem); }
  th, td { text-align: left; padding: .45rem .6rem; border-bottom: 1px solid #21262d; white-space: normal; }
  th { color: #8b949e; font-weight: 600; }
  td.mono { font-family: ui-monospace, monospace; color: #79c0ff; }
  .pill { display: inline-block; border-radius: 999px; padding: .1rem .6rem; font-size: .78rem; }
  .on  { background: #12331c; color: #3fb950; border: 1px solid #238636; }
  .off { background: #3d1618; color: #f85149; border: 1px solid #b62324; }
  .note { color: #8b949e; font-size: .85rem; }
  code { background: #161b22; border: 1px solid #30363d; border-radius: 6px; padding: .1rem .35rem; }
</style>
</head>
<body>
<main>
  <h1>${escapeHtml(data.name)}</h1>
  <p class="sub">Self-hosted Nuvio plugin &middot; v${escapeHtml(data.version)} &middot; ${data.enabledCount} of ${data.total} providers enabled</p>

  <div class="card">
    <h2 style="margin-top:0">Install in Nuvio</h2>
    <p>Add this manifest URL in <b>Settings &rarr; Content &amp; Discovery &rarr; Plugins</b>:</p>
    <div class="installbox">
      <input id="url" readonly value="${escapeHtml(installUrl)}" aria-label="Manifest URL">
      <button id="copy" type="button">Copy</button>
    </div>
    <div class="stats">
      <span>Providers enabled: <b>${data.enabledCount}</b></span>
      <span>Total: <b>${data.total}</b></span>
      <span>Health check: <a href="/healthz" style="color:#58a6ff">/healthz</a></span>
    </div>
  </div>

  <div class="card">
    <h2 style="margin-top:0">Providers</h2>
    <input class="search" id="q" type="search" placeholder="Filter by name, id or author&hellip;" aria-label="Filter providers">
    <div class="tblwrap">
      <table>
        <thead><tr><th>Status</th><th>Name</th><th>ID</th><th>Type</th><th>Author</th></tr></thead>
        <tbody id="rows"></tbody>
      </table>
    </div>
    <p class="note">Providers marked <span class="off pill">off</span> are disabled in the manifest or via
      <code>DISABLED_PROVIDERS</code> / <code>ENABLED_PROVIDERS</code> environment variables.</p>
  </div>

  <p class="note">Personal, experimental, unofficial repack. It hosts no media: the scripts run on your
    device and query third-party sites. See the repository README for credits and DMCA information.</p>
</main>
<script>
  var ROWS = ${JSON.stringify(rows)};
  function render(filter) {
    var f = (filter || '').toLowerCase();
    var tb = document.getElementById('rows');
    tb.innerHTML = '';
    ROWS.forEach(function (r) {
      var hay = (r.name + ' ' + r.id + ' ' + r.author).toLowerCase();
      if (f && hay.indexOf(f) === -1) return;
      var tr = document.createElement('tr');
      tr.innerHTML = '<td><span class="' + (r.on ? 'on' : 'off') + ' pill">' + (r.on ? 'on' : 'off') + '</span></td>'
        + '<td></td><td class="mono"></td><td></td><td></td>';
      tr.children[1].textContent = r.name;
      tr.children[2].textContent = r.id;
      tr.children[3].textContent = r.types;
      tr.children[4].textContent = r.author;
      tb.appendChild(tr);
    });
    if (!tb.children.length) {
      tb.innerHTML = '<tr><td colspan="5" style="color:#8b949e">No providers match.</td></tr>';
    }
  }
  document.getElementById('q').addEventListener('input', function (e) { render(e.target.value); });
  render('');
  document.getElementById('copy').addEventListener('click', function () {
    var input = document.getElementById('url');
    if (navigator.clipboard && navigator.clipboard.writeText) {
      navigator.clipboard.writeText(input.value).then(function () {
        var b = document.getElementById('copy');
        b.textContent = 'Copied!';
        setTimeout(function () { b.textContent = 'Copy'; }, 1500);
      });
    } else {
      input.select();
      document.execCommand('copy');
    }
  });
</script>
</body>
</html>`;
  return page;
}

// ---------------------------------------------------------------------------
// Routing
// ---------------------------------------------------------------------------
const server = http.createServer((req, res) => {
  const t0 = Date.now();
  const urlPath = decodeURIComponent((req.url || '/').split('?')[0]);
  const base = baseUrl(req);

  res.on('finish', () => log(req, res, Date.now() - t0));

  try {
    // ---- Health check -----------------------------------------------------
    if (urlPath === '/healthz') {
      return sendJson(req, res, 200, {
        status: 'ok',
        uptimeSec: Math.round((Date.now() - STARTED_AT) / 1000),
        providers: providerWhitelist.size,
        requestsServed,
      }, { 'Cache-Control': 'no-store' });
    }

    // ---- Manifest ----------------------------------------------------------
    if (urlPath === '/manifest.json' || urlPath === '/manifest') {
      const headers = {
        'Content-Type': 'application/json; charset=utf-8',
        'Content-Length': Buffer.byteLength(manifestJsonCache),
        'Cache-Control': 'public, max-age=60',
        ETag: manifestEtag,
        'Access-Control-Allow-Origin': '*',
      };
      if (isConditionalGetHit(req, manifestEtag)) {
        res.writeHead(304, headers);
        res.end();
        return;
      }
      if (wantsGzip(req)) {
        const gz = gzipFor('manifest', manifestJsonCache);
        delete headers['Content-Length'];
        headers['Content-Encoding'] = 'gzip';
        headers.Vary = 'Accept-Encoding';
        return send(req, res, 200, headers, gz);
      }
      return send(req, res, 200, headers, manifestJsonCache);
    }

    // ---- Original manifest (debugging) --------------------------------------
    if (urlPath === '/manifest.orig.json') {
      return sendJson(req, res, 200, JSON.parse(originalManifestRaw), { 'Cache-Control': 'no-store' });
    }

    // ---- Provider inventory -------------------------------------------------
    if (urlPath === '/providers.json') {
      const list = [...providerWhitelist.entries()].map(([basename, entry]) => {
        const scraper = (baseManifest.scrapers || []).find((s) => s.id === entry.scraperId) || {};
        const enabledNow = scraper.enabled !== false && !DISABLED.has(scraper.id)
          && (!ENABLED_ONLY || ENABLED_ONLY.includes(String(scraper.id).toLowerCase()));
        return {
          id: entry.scraperId, file: 'providers/' + basename,
          url: base + '/providers/' + basename, enabled: enabledNow,
          types: scraper.supportedTypes || [], size: providerMeta.get(basename)?.size || 0,
        };
      });
      return sendJson(req, res, 200, { count: list.length, providers: list }, { 'Cache-Control': 'no-store' });
    }

    // ---- Provider script ----------------------------------------------------
    const providerMatch = urlPath.match(/^\/providers\/([A-Za-z0-9._-]+\.js)$/);
    if (providerMatch) {
      const basename = providerMatch[1];
      const entry = providerWhitelist.get(basename);
      if (!entry) {
        return sendJson(req, res, 404, { error: 'Unknown provider: ' + basename });
      }
      const meta = providerMeta.get(basename);
      const headers = {
        'Content-Type': 'application/javascript; charset=utf-8',
        'Cache-Control': 'public, max-age=86400',
        ETag: meta.etag,
        'Access-Control-Allow-Origin': '*',
        Vary: 'Accept-Encoding',
      };
      if (isConditionalGetHit(req, meta.etag)) {
        res.writeHead(304, headers);
        res.end();
        return;
      }
      if (wantsGzip(req)) {
        const gz = gzipFor('p:' + basename, fs.readFileSync(entry.absPath));
        headers['Content-Encoding'] = 'gzip';
        headers['Content-Length'] = gz.length;
        return send(req, res, 200, headers, gz);
      }
      const raw = fs.readFileSync(entry.absPath);
      headers['Content-Length'] = raw.length;
      return send(req, res, 200, headers, raw);
    }

    // ---- Landing page ---------------------------------------------------------
    if (urlPath === '/' || urlPath === '/index.html') {
      const manifest = buildManifestProto();
      const html = buildLandingPage(base, manifest);
      const etag = '"' + crypto.createHash('sha1').update(html).digest('hex').slice(0, 20) + '"';
      const headers = {
        'Content-Type': 'text/html; charset=utf-8',
        'Cache-Control': 'public, max-age=60',
        ETag: etag,
        'X-Content-Type-Options': 'nosniff',
        'Referrer-Policy': 'no-referrer',
      };
      if (isConditionalGetHit(req, etag)) {
        res.writeHead(304, headers);
        res.end();
        return;
      }
      return send(req, res, 200, headers, html);
    }

    if (urlPath === '/favicon.ico') {
      res.writeHead(204);
      res.end();
      return;
    }

    // ---- 404 -------------------------------------------------------------------
    return sendJson(req, res, 404, {
      error: 'Not found',
      hint: 'Manifest is at /manifest.json — providers live under /providers/<id>.js',
    });
  } catch (err) {
    console.error('[error] ' + req.method + ' ' + req.url + ': ' + (err && err.stack || err));
    if (!res.headersSent) {
      sendJson(req, res, 500, { error: 'Internal server error' });
    } else {
      res.end();
    }
  }
});

server.listen(PORT, HOST, () => {
  console.log(`[${new Date().toISOString()}] ${baseManifest.name} v${baseManifest.version} self-host server`);
  console.log(`  listening on http://${HOST}:${PORT}`);
  console.log(`  providers whitelisted: ${providerWhitelist.size}`);
  console.log(`  manifest URL: ${(BASE_URL_ENV || 'http://localhost:' + PORT)}/manifest.json`);
  if (DISABLED.size) console.log(`  DISABLED_PROVIDERS: ${[...DISABLED].join(', ')}`);
  if (ENABLED_ONLY) console.log(`  ENABLED_PROVIDERS: ${ENABLED_ONLY.join(', ')}`);
});

// Render redeploys and instance restarts send SIGTERM — close cleanly.
function shutdown(signal) {
  console.log(`\n[${new Date().toISOString()}] ${signal} received, closing server...`);
  server.close(() => process.exit(0));
  // Fallback if keep-alive sockets linger.
  setTimeout(() => process.exit(0), 8000).unref();
}
process.on('SIGTERM', () => shutdown('SIGTERM'));
process.on('SIGINT', () => shutdown('SIGINT'));
