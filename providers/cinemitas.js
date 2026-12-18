const loadLocal0 = (() => {
  let cached;
  return () => {
    if (!cached) {
      const module = { exports: {} };
      ((module, exports) => {
/**
 * stream_labels.js — Rich stream metadata parser for Latinuvio V2
 *
 * Parses video URLs and stream metadata to produce premium two-line labels
 * showing codec, audio, HDR, source, bit depth, and more.
 *
 * Integration point: call buildStreamLabel(stream, providerName) where
 * the stream object has { url, quality, serverName/serverLabel, lang/language }.
 */

// ── Quality weight map for Nuvio's built-in sorter ──
var Q_WEIGHTS = {
  '4K': 100, '2160p': 95, '1440p': 85, '1080p': 80,
  '720p': 70, '480p': 60, '360p': 50, 'Auto': 30, 'HD': 40, 'Unknown': 0
};

// ── URL-based metadata extraction ──

function parseQuality(url, fallback) {
  var t = (url || '').toLowerCase();
  if (/2160|4k|uhd/i.test(t)) return '2160p';
  if (/1440|2k/i.test(t)) return '1440p';
  if (/1080/i.test(t)) return '1080p';
  if (/720/i.test(t)) return '720p';
  if (/480/i.test(t)) return '480p';
  if (/360/i.test(t)) return '360p';
  return fallback || 'HD';
}

function parseCodec(url, text) {
  var t = ((text || '') + ' ' + (url || '')).toLowerCase();
  if (/av1/i.test(t)) return 'AV1';
  if (/hevc|x265|h\.?265/i.test(t)) return 'x265';
  if (/x264|h\.?264/i.test(t)) return 'H.264';
  if (/vp9/i.test(t)) return 'VP9';
  return '';
}

function parseAudio(text) {
  var t = (text || '').toLowerCase();
  if (/dolby\s*atmos|atmos/i.test(t)) return 'Atmos';
  if (/truehd/i.test(t)) {
    var ch = t.match(/truehd\s*(7\.1|5\.1)/i);
    return 'TrueHD' + (ch ? ' ' + ch[1] : '');
  }
  if (/dts[\s.-]?hd/i.test(t)) return 'DTS-HD';
  if (/dts[\s.-]?x/i.test(t)) return 'DTS:X';
  if (/dts/i.test(t)) return 'DTS';
  if (/ddp|eac3|e-ac3/i.test(t)) {
    var ch2 = t.match(/(7\.1|5\.1|2\.0)/);
    return 'EAC3' + (ch2 ? ' ' + ch2[1] : '');
  }
  if (/dd\s*5\.1|ac3\s*5\.1|dolby\s*digital|dolby\s*5/i.test(t)) return 'DD 5.1';
  if (/dd\s*2\.0|ac3\s*2\.0/i.test(t)) return 'DD 2.0';
  if (/aac/i.test(t)) {
    var ch3 = t.match(/(7\.1|5\.1|2\.0)/);
    return 'AAC' + (ch3 ? ' ' + ch3[1] : '');
  }
  if (/opus/i.test(t)) return 'Opus';
  if (/mp3|mpeg/i.test(t)) return 'MP3';
  return '';
}

function parseHDR(text) {
  var t = (text || '').toLowerCase();
  if (/dolby\s*vision|dovi/i.test(t)) return 'DV';
  if (/hdr10\+/i.test(t)) return 'HDR10+';
  if (/hdr10/i.test(t)) return 'HDR10';
  if (/hdr/i.test(t)) return 'HDR';
  if (/sdr/i.test(t)) return 'SDR';
  if (/10[\s.-]?bit|hi10/i.test(t)) return '10-bit';
  return '';
}

function parseSource(text) {
  var t = (text || '').toLowerCase();
  if (/web[\s.-]?dl|webdl/i.test(t)) return 'WEB-DL';
  if (/webrip/i.test(t)) return 'WEBRip';
  if (/blu[\s.-]?ray|bluray|bdrip|brrip/i.test(t)) return 'BluRay';
  if (/hdrip/i.test(t)) return 'HDRip';
  if (/hdtv/i.test(t)) return 'HDTV';
  if (/dvdrip/i.test(t)) return 'DVDRip';
  if (/camrip|cam\b/i.test(t)) return 'CAM';
  if (/ts\b|telesync/i.test(t)) return 'TS';
  return '';
}

function parseSize(text) {
  var m = (text || '').match(/\[?([\d.]+)\s*(GB|MB|gb|mb)\]?/i);
  if (!m) return '';
  return parseFloat(m[1]).toFixed(1) + ' ' + m[2].toUpperCase();
}

function parseLanguage(text) {
  var t = (text || '').toLowerCase();
  var langs = [];
  if (/latino|español\s*latino|esp\s*lat|audio\s*latino/i.test(t)) langs.push('Latino');
  else if (/castellano|español|spanish|espa/i.test(t)) langs.push('Castellano');
  if (/subtitulado|vose|sub\b/i.test(t) && !/dub/i.test(t)) langs.push('Subtitulado');
  if (/english|inglés|eng\b/i.test(t)) langs.push('English');
  if (/dual\s*audio/i.test(t)) langs = ['Dual Audio'];
  if (/multi\s*audio/i.test(t)) langs = ['Multi Audio'];
  return langs;
}

function parseService(text) {
  var t = (text || '').toLowerCase();
  if (/netflix|nf\b/i.test(t)) return 'Netflix';
  if (/amazon|amzn|prime\s*video/i.test(t)) return 'Prime Video';
  if (/disney\+|disney\s*plus/i.test(t)) return 'Disney+';
  if (/apple\s*tv\+?|aptv/i.test(t)) return 'Apple TV+';
  if (/hbo\s*max/i.test(t)) return 'Max';
  if (/\bhbo\b/i.test(t)) return 'HBO';
  if (/hulu/i.test(t)) return 'Hulu';
  if (/paramount\+?/i.test(t)) return 'Paramount+';
  if (/peacock/i.test(t)) return 'Peacock';
  return '';
}

function parseIMAX(text) {
  return /\bimax\b/i.test(text || '') ? 'IMAX' : '';
}

function parseFPS(text) {
  var m = (text || '').match(/\b(60|50|30|25|24)\s*fps\b/i);
  return m ? m[1] + 'FPS' : '';
}

function parseHost(url, server) {
  var u = (url || '').toLowerCase();
  var s = (server || '').toLowerCase();
  if (/goodstream|gs\.one/i.test(u + s)) return 'GoodStream';
  if (/vimeos|vms\.sh/i.test(u + s)) return 'Vimeos';
  if (/streamwish|hlswish|hglink|embedwish|awish|strwish|wishfast|dwish|filelions|wishembed/i.test(u + s)) return 'StreamWish';
  if (/filemoon|moonalu|moonembed|bysedikamoum|fmoon/i.test(u + s)) return 'Filemoon';
  if (/vidhide|vidhidepro|vidhidevip|vadisov|vaiditv|vhaudm|dintezuvio|vedonm/i.test(u + s)) return 'VidHide';
  if (/voe\.sx|voe-sx|voex|marissashare|cloudwindow/i.test(u + s)) return 'VOE';
  if (/doodstream|dood\.|ds2video/i.test(u + s)) return 'DoodStream';
  if (/uqload/i.test(u + s)) return 'Uqload';
  if (/ok\.ru|okru/i.test(u + s)) return 'OK.ru';
  if (/pixeldrain/i.test(u + s)) return 'Pixeldrain';
  return s || server || '';
}

// ── Label builder ──

function buildStreamLabel(stream, providerName) {
  var url = stream.url || '';
  var quality = stream.quality || parseQuality(url, 'HD');
  var server = stream.serverName || stream.serverLabel || stream.servername || '';
  var language = stream.lang || stream.language || stream.audio || '';
  var rawText = stream.rawText || stream.description || stream.label || '';
  var combined = url + ' ' + rawText + ' ' + (server || '');
  var isReal = stream.isReal === true;
  var isVerified = stream.verified === true;
  var checkMark = isReal ? ' \u2705' : '';

  // Parse metadata
  var codec = parseCodec(url, combined);
  var audio = parseAudio(combined);
  var hdr = parseHDR(combined);
  var source = parseSource(combined);
  var size = parseSize(combined);
  var imax = parseIMAX(combined);
  var fps = parseFPS(combined);
  var service = parseService(combined);
  var host = parseHost(url, server);
  var langs = parseLanguage(language || combined);

  // Both lines actually empty means we fall back
  if (!langs.length) langs = ['Latino'];

  // ── Build line 1 (name): Provider • Quality • IMAX • Service ──
  var nameParts = [providerName, quality.toUpperCase()];
  if (imax) nameParts.push(imax);
  if (service) nameParts.push(service);
  if (host) nameParts.push(host);
  var name = nameParts.join(' • ') + checkMark;

  // ── Build line 2 (title): multi-line with metadata ──
  var line1Parts = [];
  if (langs.length) line1Parts.push(langs.join(' • '));
  if (size) line1Parts.push(size);
  var line1 = line1Parts.join(' • ');

  var line2Parts = [];
  if (source) line2Parts.push(source);
  if (codec) line2Parts.push(codec);
  if (hdr) line2Parts.push(hdr);
  if (audio) line2Parts.push(audio);
  if (fps) line2Parts.push(fps);
  var line2 = line2Parts.join(' • ');

  var title;
  if (line1 && line2) title = line1 + '\n' + line2;
  else if (line1) title = line1;
  else if (line2) title = line2;
  else title = langs.join(' • ') + ' - ' + (host || server || 'Server');

  // Quality weight for Nuvio's sorter
  var qNorm = quality.toLowerCase().replace(/p$/i, '');
  var resWeight = Q_WEIGHTS[quality] || Q_WEIGHTS['HD'];

  return {
    name: name,
    title: title,
    quality: quality,
    _resWeight: resWeight,
    _sizeWeight: size ? parseFloat(size) * (size.toUpperCase().includes('GB') ? 1024 : 1) : 0
  };
}

// Export for CommonJS environments
if (typeof module !== 'undefined' && module.exports) {
  module.exports = {
    buildStreamLabel: buildStreamLabel,
    parseQuality: parseQuality,
    parseCodec: parseCodec,
    parseAudio: parseAudio,
    parseHDR: parseHDR,
    parseSource: parseSource,
    parseSize: parseSize,
    parseLanguage: parseLanguage,
    parseService: parseService,
    Q_WEIGHTS: Q_WEIGHTS
  };
}

      })(module, module.exports);
      cached = module;
    }
    return cached.exports;
  };
})();
const loadLocal1 = (() => {
  let cached;
  return () => {
    if (!cached) {
      const module = { exports: {} };
      ((module, exports) => {
/**
 * Embed resolvers for uqload, goodstream, vimeos, voe, streamwish, vidhide, dood, ok.ru.
 *
 * NUVIO-SAFE — uses only the global `fetch` (QuickJS), never require('https')/Buffer/axios/process.
 * Self-contained (no local file requires). Resolves embed -> direct m3u8/mp4 and validates the
 * result (probe cache + fake/sample URL pruning) so providers surface only playable links.
 */

const UA = 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120.0.0.0 Safari/537.36';
const HEADERS = {
  'User-Agent': UA,
  'Accept': 'text/html,application/xhtml+xml,application/xml;q=0.9,image/avif,image/webp,*/*;q=0.8',
  'Accept-Language': 'es-MX,es;q=0.9,en;q=0.8',
  'Connection': 'keep-alive',
  'Upgrade-Insecure-Requests': '1',
};

/** QuickJS-safe AbortSignal.timeout → AbortController → undefined. */
function timeoutSignal(ms) {
  try {
    if (typeof AbortSignal !== 'undefined' && typeof AbortSignal.timeout === 'function') return AbortSignal.timeout(ms);
  } catch (e) {}
  try {
    if (typeof AbortController === 'function' && typeof setTimeout === 'function') {
      const c = new AbortController();
      const t = setTimeout(() => { try { c.abort(); } catch (e) {} }, ms);
      return c.signal;
    }
  } catch (e) {}
  return undefined;
}

/** Fetch a page, return its text or null on failure. Global fetch + optional referer. */
async function fetchPage(url, referer = '') {
  try {
    const r = await fetch(url, { headers: referer ? { ...HEADERS, 'Referer': referer } : HEADERS, redirect: 'follow', signal: timeoutSignal(12000) });
    if (!r.ok) return null;
    return await r.text();
  } catch (e) { return null; }
}

/** Dean Edwards packer unpacker, base-62 aware (radix >36). Pure string, no eval. */
function unpackEval(script) {
  const m = script.match(/\('([\s\S]+?)',\s*(\d+),\s*(\d+),\s*'([\s\S]+?)'\.split\('\|'\)/);
  if (!m) return null;
  const chars = '0123456789abcdefghijklmnopqrstuvwxyzABCDEFGHIJKLMNOPQRSTUVWXYZ';
  const radix = parseInt(m[2], 10);
  const symtab = m[4].split('|');
  const unbase = (s) => { let v = 0; for (const c of s) { const i = chars.indexOf(c); if (i === -1) return NaN; v = v * radix + i; } return v; };
  return m[1].replace(/\b([0-9a-zA-Z]+)\b/g, (w) => {
    const idx = unbase(w);
    return (!isNaN(idx) && idx < symtab.length && symtab[idx] && symtab[idx] !== '') ? symtab[idx] : w;
  });
}

function extractM3u8(text) {
  const m = text.match(/https?:\/\/[^\s"'<>\\]+\.m3u8[^\s"'<>\\]*/i);
  return m ? m[0].replace(/\\u0026/g, '&').replace(/\\\//g, '/') : null;
}

/**
 * Embed hosts verified dead (whole player path 404s even in a real browser).
 * Skipping them keeps a provider from burning its timeout budget on sources
 * that cannot resolve. Re-check before assuming this is permanent.
 */
const DEAD_EMBED_HOSTS = /(?:zembed\.to)/i;
function isDeadEmbedHost(url) {
  return DEAD_EMBED_HOSTS.test(String(url || ''));
}

function isPlayableMediaUrl(u) {
  const s = (u || '').toLowerCase();
  return /\.m3u8(\?|$)/.test(s) || /\.mp4(\?|$)/.test(s) || /\.mpd(\?|$)/.test(s) || /\.mkv(\?|$)/.test(s) || /\/hls2?\//.test(s) || /\/master\.m3u8/.test(s);
}

/** Reject known sample/test/fake/analytics URLs so a bogus "good-looking" link never surfaces. */
function isKnownFakeDirectUrl(u) {
  const s = (u || '').toLowerCase();
  return s.includes('test-videos.co.uk') || s.includes('big_buck_bunny') || s.includes('bigbuckbunny') ||
    s.includes('sample-videos.com') || s.includes('example.com') || s.includes('localhost') ||
    s.includes('.cryptojobss') || s.includes('google-analytics') || s.includes('doubleclick') ||
    s.includes('/troll/master.m3u8');
}

// ── validation cache (url -> {verified, quality, isReal}) ──────────────────
const VALIDATION_CACHE = new Map();
const V_CACHE_MAX = 200, V_CACHE_TTL = 30 * 60 * 1000;
function vGet(k) { const e = VALIDATION_CACHE.get(k); if (!e) return undefined; if (Date.now() > e.exp) { VALIDATION_CACHE.delete(k); return undefined; } return e.value; }
function vSet(k, v) { if (VALIDATION_CACHE.size >= V_CACHE_MAX) VALIDATION_CACHE.delete(VALIDATION_CACHE.keys().next().value); VALIDATION_CACHE.set(k, { value: v, exp: Date.now() + V_CACHE_TTL }); }

/** Infer quality from a master playlist (RESOLUTION, letterbox-aware) or URL. */
function detectHlsQuality(content, url) {
  let best = 0;
  const re = /RESOLUTION=(\d+)x(\d+)/gi; let m;
  while ((m = re.exec(content))) { const w = +m[1], h = +m[2]; const eq = Math.max(h, Math.round(w * 9 / 16)); if (eq > best) best = eq; }
  if (best >= 2160) return '4K';
  if (best >= 1080) return '1080p';
  if (best >= 720) return '720p';
  const um = (url || '').match(/[_-](\d{3,4})p/i);
  return um ? um[1] + 'p' : (best ? best + 'p' : '1080p');
}

/**
 * Validate a resolved stream: Range-probe the URL (cheap), sniff HLS quality,
 * mark expired/403 as not verified. Cached per url. Never throws.
 */
async function validateStream(stream) {
  const u = stream && stream.url;
  if (!u) return stream;
  if (isKnownFakeDirectUrl(u)) return { ...stream, verified: false, isReal: false };
  const cached = vGet(u);
  if (cached) return { ...stream, ...cached };
  let verified = false, quality = '1080p', isReal = false;
  try {
    const r = await fetch(u, { headers: { 'User-Agent': UA, 'Range': 'bytes=0-0', ...(stream.headers || {}) }, redirect: 'follow', signal: timeoutSignal(6000) });
    if (r.ok || r.status === 206) {
      verified = true; isReal = true;
      if (/\.m3u8(\?|$)/.test(u)) { const t = await r.text().catch(() => ''); const q = detectHlsQuality(t, u); if (q) quality = q; }
    }
  } catch (e) {}
  const verdict = { verified, quality, isReal };
  vSet(u, verdict);
  return { ...stream, ...verdict };
}

// ── per-host resolvers (embedUrl -> stream | null) ─────────────────────────

async function resolveUqload(embedUrl) {
  const html = await fetchPage(embedUrl);
  if (!html) return null;
  let sm = html.match(/sources\s*:\s*\[([^\]]+)\]/);
  if (!sm) {
    const pm = html.match(/eval\s*\(\s*function\s*\(p,a,c,k,e,[dr]\)[\s\S]*?\.split\('\|'\)[^)]*\)\)/);
    if (pm) { const up = unpackEval(pm[0]); if (up) sm = up.match(/sources\s*:\s*\[([^\]]+)\]/); }
  }
  if (!sm) return null;
  const url = extractM3u8(sm[1]) || sm[1].match(/https?:\/\/[^\s"'<>]+/)?.[0];
  if (!url || !url.startsWith('http')) return null;
  return { url, server: 'Uqload', quality: '1080p', headers: { 'Referer': 'https://uqload.com/', 'User-Agent': UA } };
}

async function resolveGoodstream(embedUrl) {
  const html = await fetchPage(embedUrl);
  if (!html) return null;
  const fm = html.match(/file\s*:\s*"(https?:\/\/[^"]+\.m3u8[^"]*)"/i);
  if (fm) return { url: fm[1], server: 'GoodStream', quality: '1080p', headers: { 'Referer': 'https://goodstream.one/', 'Origin': 'https://goodstream.one', 'User-Agent': UA } };
  const m3 = extractM3u8(html);
  return m3 ? { url: m3, server: 'GoodStream', quality: '1080p', headers: { 'Referer': 'https://goodstream.one/', 'User-Agent': UA } } : null;
}

async function resolveVimeos(embedUrl) {
  const html = await fetchPage(embedUrl);
  if (!html) return null;
  const pm = html.match(/eval\s*\(\s*function\s*\(p,a,c,k,e,[dr]\)[\s\S]*?\.split\('\|'\)[^)]*\)\)/);
  if (pm) { const up = unpackEval(pm[0]); if (up) { const url = extractM3u8(up); if (url) return { url, server: 'Vimeos', quality: '1080p', headers: { 'Referer': 'https://vimeos.net/', 'Origin': 'https://vimeos.net', 'User-Agent': UA } }; } }
  const m3 = extractM3u8(html);
  return m3 ? { url: m3, server: 'Vimeos', quality: '1080p', headers: { 'Referer': 'https://vimeos.net/', 'User-Agent': UA } } : null;
}

async function resolveAudinifer(embedUrl) {
  const html = await fetchPage(embedUrl);
  if (!html) return null;
  const pm = html.match(/eval\s*\(\s*function\s*\(p,a,c,k,e,[dr]\)[\s\S]*?\.split\('\|'\)[^)]*\)\)/);
  if (pm) {
    const up = unpackEval(pm[0]);
    if (up) {
      const m3u8 = extractM3u8(up);
      if (m3u8) return { url: m3u8, server: 'Audinifer', quality: '1080p', headers: { Referer: embedUrl, 'User-Agent': UA } };
      const f = up.match(/(?:file|src)\s*[:=]\s*["']([^"']+)["']/i);
      if (f && f[1] && f[1].startsWith('http')) return { url: f[1], server: 'Audinifer', quality: '1080p', headers: { Referer: embedUrl, 'User-Agent': UA } };
    }
  }
  const m3 = extractM3u8(html);
  return m3 ? { url: m3, server: 'Audinifer', quality: '1080p', headers: { Referer: embedUrl, 'User-Agent': UA } } : null;
}

/** VOE / voe-unblocker: ROT13 -> strip noise -> base64 -> -3 shift -> reverse -> base64 -> JSON.source */
async function resolveVoe(embedUrl) {
  const html = await fetchPage(embedUrl);
  if (!html) return null;
  if (html.includes('window.location.href') && html.length < 2000) {
    const rm = html.match(/window\.location\.href\s*=\s*["']([^"']+)["']/i);
    if (rm) return resolveVoe(rm[1]);
  }
  const m = html.match(/<script type="application\/json">([\s\S]*?)<\/script>/);
  let enc = null;
  if (m) { try { enc = JSON.parse(m[1].trim()); enc = Array.isArray(enc) ? enc[0] : enc; } catch (e) { enc = null; } }
  if (typeof enc === 'string') {
    try {
      let d = enc.replace(/[a-zA-Z]/g, (c) => { const code = c.charCodeAt(0), lim = c <= 'Z' ? 90 : 122, s = code + 13; return String.fromCharCode(lim >= s ? s : s - 26); });
      ['@$', '^^', '~@', '%?', '*~', '!!', '#&'].forEach((n) => { d = d.split(n).join(''); });
      const s1 = atob(d);
      let sh = '';
      for (let i = 0; i < s1.length; i++) sh += String.fromCharCode(s1.charCodeAt(i) - 3);
      const data = JSON.parse(atob(sh.split('').reverse().join('')));
      const u = data && (data.source || data.direct_access_url);
      if (u) return { url: u, server: 'VOE', quality: '1080p', headers: { 'User-Agent': UA, Referer: embedUrl } };
    } catch (e) {}
  }
  const raw = html.match(/["'](https?:\/\/[^"']+?\.m3u8[^"']*?)["']/i);
  return raw ? { url: raw[1], server: 'VOE', quality: '1080p', headers: { 'User-Agent': UA, Referer: embedUrl } } : null;
}

/** StreamWish/hlswish/wishfast/awish/filelions: 32-hex MD5 beacon `/dl?op=view&...&hls4=1`. */
async function resolveStreamWish(embedUrl) {
  const rawId = ((embedUrl.match(/\/e\/([^/]+)/i) || [])[1] || embedUrl.split('/').pop() || '').replace(/\.html$/, '');
  const host = (embedUrl.match(/^(https?:\/\/[^/]+)/) || [])[1] || 'https://hlswish.com';
  const mirrors = [host, 'https://streamwish.to', 'https://awish.pro', 'https://wishfast.top', 'https://hanerix.com'];
  for (const base of mirrors) {
    try {
      const mirror = `${base}/e/${rawId}`;
      const html = await fetchPage(mirror, mirror);
      if (!html) continue;
      let m3u8 = null;
      const hash = html.match(/[0-9a-f]{32}/i);
      if (hash) {
        const dl = `${new URL(mirror).origin}/dl?op=view&file_code=${rawId}&hash=${hash[0]}&embed=1&referer=&adb=1&hls4=1`;
        try { const t = await fetchPage(dl, mirror); if (t) { const mm = t.match(/https?:\/\/[^"']+\.m3u8[^"']*/); if (mm) m3u8 = mm[0]; } } catch (e) {}
      }
      if (!m3u8) {
        const pm = html.match(/eval\s*\(\s*function\s*\(p,a,c,k,e,[a-z]\)[\s\S]*?\.split\('\|'\)[^)]*\)\)/);
        if (pm) { const up = unpackEval(pm[0]); if (up) m3u8 = extractM3u8(up); }
      }
      if (!m3u8) { const fm = html.match(/file\s*:\s*["']([^"']+\.m3u8[^"']*)["']/i); if (fm) m3u8 = fm[1]; }
      if (!m3u8) m3u8 = extractM3u8(html);
      if (m3u8) return { url: m3u8, server: 'StreamWish', quality: '1080p', headers: { 'User-Agent': UA, Referer: mirror, 'Origin': new URL(mirror).origin } };
    } catch (e) {}
  }
  return null;
}

/** VidHide/dintezuvio/minochinos: packer -> hls4/hls2. */
async function resolveVidHide(embedUrl) {
  const html = await fetchPage(embedUrl);
  if (!html) return null;
  const block = html.match(/eval\s*\(\s*function\s*\(p,a,c,k,e,[rd]\)[\s\S]*?\.split\('\|'\)[^)]*\)\s*\)/);
  if (block) {
    const up = unpackEval(block[0]);
    if (up) {
      const hls = (up.match(/"hls4"\s*:\s*"([^"]+)"/) || up.match(/"hls2"\s*:\s*"([^"]+)"/))[1];
      if (hls) { const origin = new URL(embedUrl).origin; return { url: hls.startsWith('http') ? hls : origin + hls, server: 'VidHide', quality: '1080p', headers: { 'User-Agent': UA, Referer: origin + '/' } }; }
    }
  }
  const m3 = extractM3u8(html);
  return m3 ? { url: m3, server: 'VidHide', quality: '1080p', headers: { 'User-Agent': UA, Referer: embedUrl } } : null;
}

/** Dood/ds2play: MD5 pass_md5 challenge. */
async function resolveDood(embedUrl) {
  const html = await fetchPage(embedUrl);
  if (!html) return null;
  const host = (embedUrl.match(/^(https?:\/\/[^/]+)/) || [])[1] || 'https://dood.to';
  const m = html.match(/\$\.get\(\s*["']\/pass_md5\/([^"']+)["']/);
  if (!m) { const m3 = extractM3u8(html); return m3 ? { url: m3, server: 'Dood', quality: '1080p', headers: { 'User-Agent': UA, Referer: embedUrl } } : null; }
  try {
    const token = (await fetchPage(`${host}/pass_md5/${m[1]}`, embedUrl) || '').trim();
    if (token) return { url: `${token}${Math.random().toString(36).substring(2, 12)}?token=${m[1]}&expiry=${Date.now()}`, server: 'Dood', quality: '1080p', headers: { 'User-Agent': UA, Referer: `${host}/` } };
  } catch (e) {}
  return null;
}

/** OK.ru / odnoklassniki: videoPlayerMetadata POST. */
async function resolveOkru(embedUrl) {
  const idm = String(embedUrl || '').match(/(?:videoembed|video|live)\/(\d+)/i);
  const mid = idm ? idm[1] : ((String(embedUrl).match(/[?&](?:mid|id)=(\d+)/i) || [])[1] || '');
  if (!mid) return null;
  const ua = 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/124.0.0.0 Safari/537.36';
  try {
    const html = await fetch('https://ok.ru/videoembed/' + mid, {
      headers: {
        'User-Agent': ua,
        'Accept': 'text/html,application/xhtml+xml,application/xml;q=0.9,*/*;q=0.8',
        'Accept-Language': 'es-MX,es;q=0.9,en;q=0.8',
        'Referer': 'https://ok.ru/',
      },
      signal: timeoutSignal(12000),
    }).then(function (r) { return r.text(); }).catch(function () { return ''; });
    if (!html) return null;
    if (/data-movie-id="null"/i.test(html)) return null;
    const clean = function (s) {
      return String(s).replace(/\\u0026/gi, '&').replace(/\\\//g, '/').replace(/&amp;/g, '&').replace(/^\/\//, 'https://');
    };
    let hls = null;
    const opts = html.match(/data-options="([\s\S]*?)"/i);
    if (opts) {
      const decoded = opts[1]
        .replace(/&quot;/g, '"').replace(/&#0?38;/g, '&').replace(/&amp;/g, '&')
        .replace(/\\"/g, '"').replace(/\\\//g, '/').replace(/\\u0026/gi, '&').replace(/\\\\/g, '\\');
      try {
        const data = JSON.parse(decoded);
        const raw = data && data.flashvars && data.flashvars.metadata;
        const meta = typeof raw === 'string' ? JSON.parse(raw) : (raw || {});
        hls = meta.hlsManifestUrl || meta.hlsMasterPlaylistUrl || null;
        const videos = Array.isArray(meta.videos) ? meta.videos : [];
        if (!hls && videos.length) {
          const order = ['full', 'hd', 'sd', 'low', 'lowest'];
          videos.sort(function (a, b) {
            const ai = order.indexOf(String((a && a.name) || '').toLowerCase());
            const bi = order.indexOf(String((b && b.name) || '').toLowerCase());
            return (ai < 0 ? 99 : ai) - (bi < 0 ? 99 : bi);
          });
          const v = videos.find(function (x) { return x && x.url; });
          if (v) {
            const name = String(v.name || '').toLowerCase();
            return {
              url: clean(v.url), server: 'OK.ru',
              quality: name.indexOf('full') >= 0 ? '1080p' : name.indexOf('hd') >= 0 ? '720p' : name.indexOf('sd') >= 0 ? '480p' : '360p',
              headers: { 'User-Agent': ua, 'Referer': 'https://ok.ru/', 'Origin': 'https://ok.ru' },
            };
          }
        }
      } catch (e) {}
    }
    if (!hls) {
      const hm = html.match(/"hlsManifestUrl"\s*:\s*"([^"]+)"/);
      if (hm) hls = hm[1];
    }
    if (!hls) return null;
    let url = clean(hls);
    if (url.indexOf('//') === 0) url = 'https:' + url;
    return { url: url, server: 'OK.ru', quality: '1080p', headers: { 'User-Agent': ua, 'Referer': 'https://ok.ru/', 'Origin': 'https://ok.ru' } };
  } catch (e) { return null; }
}

/** Bysezoxexe resolver: SPA with an embedded token; probe API endpoints for the stream. */
async function resolveBysezoxexe(embedUrl) {
  const html = await fetchPage(embedUrl);
  if (!html) return null;
  const token = ((html.match(/["']token["']\s*:\s*["']([^"']+)["']/) || [])[1])
    || ((html.match(/["'](?:fileId|videoId|file_code|hash)["']\s*:\s*["']([^"']+)["']/) || [])[1])
    || ((embedUrl.match(/\/([a-z0-9]{8,})$/i) || [])[1]);
  if (!token) return null;
  const origin = 'https://bysezoxexe.com';
  const can = [`${origin}/api/video/${token}`, `${origin}/api/play/${token}`, `${origin}/api/stream/${token}`, `${origin}/api/get/${token}`];
  for (const u of can) {
    const t = await fetchPage(u, origin + '/');
    if (!t) continue;
    const m3 = extractM3u8(t);
    if (m3) return { url: m3, server: 'Bysezoxexe', quality: '1080p', headers: { Referer: origin + '/', 'User-Agent': UA } };
    try {
      const j = JSON.parse(t);
      const f = j.url || j.file || j.stream_url || j.streaming_url || (j.data && (j.data.url || j.data.file || j.data.streaming_url));
      if (f && f.startsWith('http')) return { url: f, server: 'Bysezoxexe', quality: '1080p', headers: { Referer: origin + '/', 'User-Agent': UA } };
    } catch (e) {}
  }
  return null;
}

/** Vidara resolver: jwplayer loads streaming_url from /api/stream?filecode=<id>. */
async function resolveVidara(embedUrl) {
  const html = await fetchPage(embedUrl);
  if (!html) return null;
  const id = ((embedUrl.match(/\/e\/([^/]+)/i) || [])[1]) || ((embedUrl.match(/\/player\/([^/]+)/i) || [])[1]);
  if (!id) return null;
  const api = `https://vidara.so/api/stream?filecode=${encodeURIComponent(id)}`;
  try {
    const r = await fetch(api, { headers: { 'User-Agent': UA, 'Referer': embedUrl, 'Accept': 'application/json' }, signal: timeoutSignal(8000) });
    if (!r.ok) return null;
    const j = await r.json();
    const f = j.streaming_url || j.file || j.url || j.source || (j.data && (j.data.streaming_url || j.data.url || j.data.file));
    if (f && f.startsWith('http')) return { url: f, server: 'Vidara', quality: '1080p', headers: { Referer: embedUrl, 'User-Agent': UA } };
  } catch (e) {}
  return null;
}

/**
 * Embed-shortener JWT unwrap.
 *
 * Several catalog APIs (doramasflix `getEpisodeLinks`, peliculasflix
 * `getMovieLinks`) hand out links of the form
 *   https://embedshortener.co/e/<JWT>   or   https://fkplayer.xyz/e/<JWT>
 * whose payload carries the real embed either as `embed` or as `link`
 * (base64). Unwrapping it turns an opaque host into voe.sx / flaswish /
 * streamwish / primeload, which the resolvers below already understand.
 */
function base64Decode(str) {
  try {
    if (typeof atob === 'function') return atob(String(str).replace(/-/g, '+').replace(/_/g, '/'));
  } catch (e) {}
  try {
    if (typeof Buffer !== 'undefined') return Buffer.from(String(str).replace(/-/g, '+').replace(/_/g, '/'), 'base64').toString('utf8');
  } catch (e) {}
  return '';
}

function decodeEmbedShortener(url) {
  const u = String(url || '');
  if (!/embedshortener\.|fkplayer\.|shortener|fkplayer/i.test(u)) return null;
  const tok = u.split('/e/').pop().split(/[?#]/)[0];
  const parts = tok.split('.');
  if (parts.length < 2) return null;
  let payload = null;
  try { payload = JSON.parse(base64Decode(parts[1])); } catch (e) { return null; }
  if (!payload) return null;
  if (payload.embed && /^https?:/i.test(payload.embed)) return payload.embed;
  if (payload.link) {
    const decoded = base64Decode(payload.link);
    if (/^https?:/i.test(decoded)) return decoded;
  }
  return null;
}

/** primeload.co: /embed/<id> exposes random StreamWish-family mirror hosts. */
async function resolvePrimeload(embedUrl) {
  const html = await fetchPage(embedUrl, 'https://embedshortener.co/');
  if (!html) return null;
  const mirrors = [...new Set([...html.matchAll(/["'](\/\/[a-z0-9.-]+\.[a-z]{2,}\/[A-Za-z0-9_-]{6,}\/\d+)["']/gi)].map(m => 'https:' + m[1]))];
  for (const mirror of mirrors.slice(0, 4)) {
    try {
      const page = await fetchPage(mirror, embedUrl);
      if (!page) continue;
      const direct = extractM3u8(page);
      if (direct) return { url: direct, server: 'Primeload', quality: '1080p', headers: { 'User-Agent': UA, Referer: mirror } };
      // some builds hide the playlist in a base64 blob
      for (const m of page.matchAll(/atob\(\s*["']([A-Za-z0-9+/=]{40,})["']\s*\)/g)) {
        const dec = base64Decode(m[1]);
        const u2 = extractM3u8(dec);
        if (u2) return { url: u2, server: 'Primeload', quality: '1080p', headers: { 'User-Agent': UA, Referer: mirror } };
      }
    } catch (e) {}
  }
  return null;
}

/**
 * Generic wrapper-player resolver: some sites embed their own player page
 * (e.g. paulinito.com/player/<id>/ from pelis182's universal-vast-player) which
 * simply prints the final m3u8/mp4 in its source. Fetch and extract it.
 */
async function resolveGenericPage(embedUrl) {
  const html = await fetchPage(embedUrl, embedUrl);
  if (!html) return null;
  let m3u8 = extractM3u8(html);
  if (!m3u8) {
    const m = html.match(/(?:file|source|src)\s*[:=]\s*["']([^"']+\.(?:m3u8|mp4)[^"']*)["']/i);
    if (m) m3u8 = m[1];
  }
  if (!m3u8) {
    const rel = html.match(/["'](\/\/[^"'\s]+\.m3u8[^"'\s]*)["']/i);
    if (rel) m3u8 = 'https:' + rel[1];
  }
  if (!m3u8) return null;
  if (m3u8.startsWith('//')) m3u8 = 'https:' + m3u8;
  if (!/^https?:/i.test(m3u8)) {
    try { m3u8 = new URL(m3u8, embedUrl).href; } catch (e) { return null; }
  }
  let host = '';
  try { host = new URL(embedUrl).origin + '/'; } catch (e) {}
  return { url: m3u8, server: 'Wrapper', quality: '1080p', headers: { 'User-Agent': UA, Referer: host || embedUrl } };
}

/**
 * Generic dispatcher: detects host and calls the matching resolver, validates the result.
 */
async function resolveEmbed(embedUrl) {
  // hosts whose whole player path is gone — fail fast instead of timing out
  if (isDeadEmbedHost(embedUrl)) return null;
  // unwrap embed-shortener JWTs first
  const unwrapped = decodeEmbedShortener(embedUrl);
  if (unwrapped) {
    const inner = await resolveEmbed(unwrapped);
    if (inner) return inner;
  }
  const u = (embedUrl || '').toLowerCase();
  let s = null;
  if (u.includes('uqload') || u.includes('oneupload')) s = await resolveUqload(embedUrl);
  else if (u.includes('goodstream')) s = await resolveGoodstream(embedUrl);
  else if (u.includes('vimeos')) s = await resolveVimeos(embedUrl);
  else if (u.includes('primeload')) s = await resolvePrimeload(embedUrl);
  else if (u.includes('bysezoxexe')) s = await resolveBysezoxexe(embedUrl);
  else if (u.includes('audinifer')) s = await resolveAudinifer(embedUrl);
  else if (u.includes('vidara')) s = await resolveVidara(embedUrl);
  else if (u.includes('voe')) s = await resolveVoe(embedUrl);
  else if (u.includes('flaswish') || u.includes('hglink') || u.includes('hglamioz') || u.includes('streamwish') || u.includes('hlswish') || u.includes('wishfast') || u.includes('awish') || u.includes('filelions') || u.includes('wishembed') || u.includes('dhcplay')) s = await resolveStreamWish(embedUrl);
  else if (u.includes('vidhide') || u.includes('dintezuvio') || u.includes('minochinos') || u.includes('morencius') || u.includes('movearnpre') || u.includes('luluvdo')) s = await resolveVidHide(embedUrl);
  else if (u.includes('dood') || u.includes('ds2play')) s = await resolveDood(embedUrl);
  else if (u.includes('ok.ru') || u.includes('odnoklassniki')) s = await resolveOkru(embedUrl);
  // last resort: treat the URL as a wrapper player page and scrape the media URL
  if (!s) s = await resolveGenericPage(embedUrl);
  if (s && s.url && s.url !== embedUrl && !isKnownFakeDirectUrl(s.url)) return await validateStream(s);
  return null;
}

/** Fastream resolver (fastream.to): packer/m3u8 extraction; the CDN needs Accept-Language. */
async function resolveFastream(embedUrl) {
  const ua = 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/124.0.0.0 Safari/537.36';
  const headers = {
    'User-Agent': ua,
    'Referer': 'https://fastream.to/',
    'Origin': 'https://fastream.to',
    'Accept': '*/*',
    'Accept-Language': 'es-MX,es;q=0.9,en;q=0.8',
  };
  const playbackHeaders = { 'User-Agent': ua, 'Referer': 'https://fastream.to/', 'Accept-Language': headers['Accept-Language'] };
  const qualityOf = function (u) {
    u = String(u).toLowerCase();
    return u.indexOf('1080') >= 0 ? '1080p' : u.indexOf('720') >= 0 ? '720p' : u.indexOf('480') >= 0 ? '480p' : u.indexOf('360') >= 0 ? '360p' : 'HD';
  };
  if (/\.m3u8/i.test(embedUrl)) return { url: embedUrl, server: 'Fastream', quality: qualityOf(embedUrl), headers: playbackHeaders };
  try {
    const html = await fetch(embedUrl, { headers: headers, signal: timeoutSignal(15000) }).then(function (r) { return r.text(); });
    let code = html;
    const packed = html.match(/eval\(function\(p,a,c,k,e,[dr]\)\{[\s\S]*?\}\('([\s\S]*?)',(\d+),(\d+),'([\s\S]*?)'\.split\('\|'\)/);
    if (packed) code = unpackPacker(packed[1], parseInt(packed[2], 10), parseInt(packed[3], 10), packed[4].split('|'));
    let m = code.match(/(https?:\/\/[^"'\s]+\.m3u8[^"'\s]*)/i) || html.match(/(https?:\/\/[^"'\s]+\.m3u8[^"'\s]*)/i);
    if (!m) {
      const fm = code.match(/file\s*:\s*["']([^"']+)["']/i) || html.match(/file\s*:\s*["']([^"']+)["']/i);
      if (fm) m = [null, fm[1]];
    }
    if (!m) return null;
    let url = m[1];
    if (url.indexOf('//') === 0) url = 'https:' + url;
    return { url: url, server: 'Fastream', quality: qualityOf(url), headers: playbackHeaders };
  } catch (e) { return null; }
}

function unpackPacker(p, a, c, k) {
  try {
    while (c--) { if (k[c]) p = p.replace(new RegExp('\\b' + intToBase(c, a) + '\\b', 'g'), k[c]); }
    return p;
  } catch (e) { return p; }
}

function intToBase(n, base) {
  const alphabet = '0123456789abcdefghijklmnopqrstuvwxyzABCDEFGHIJKLMNOPQRSTUVWXYZ';
  if (n === 0) return alphabet[0];
  let out = '';
  while (n > 0) { out = alphabet[n % base] + out; n = Math.floor(n / base); }
  return out;
}

module.exports = {
  resolveUqload, resolveGoodstream, resolveVimeos, resolveBysezoxexe, resolveAudinifer,
  resolveVidara, resolveFastream, resolveVoe, resolveStreamWish, resolveVidHide, resolveDood, resolveOkru,
  resolveEmbed, validateStream, isPlayableMediaUrl, isKnownFakeDirectUrl, detectHlsQuality, fetchPage,
  decodeEmbedShortener, resolvePrimeload, resolveGenericPage, base64Decode,
};

      })(module, module.exports);
      cached = module;
    }
    return cached.exports;
  };
})();
/* __FETCH_RETRY__ */
(function () {
  var g = (typeof globalThis !== 'undefined') ? globalThis
    : (typeof self !== 'undefined') ? self
    : (typeof global !== 'undefined') ? global
    : (typeof window !== 'undefined') ? window
    : null;
  if (!g || typeof g.fetch !== 'function' || g.fetch.__RETRY_WRAPPED__ || typeof setTimeout !== 'function') return;
  var _f = g.fetch;
  function _timeoutSignal(ms) {
    try {
      if (typeof AbortSignal !== 'undefined' && typeof AbortSignal.timeout === 'function') return AbortSignal.timeout(ms);
    } catch (e) {}
    try {
      if (typeof AbortController === 'function' && typeof setTimeout === 'function') {
        var c = new AbortController();
        var t = setTimeout(function () { try { c.abort(); } catch (e) {} }, ms);
        return c.signal;
      }
    } catch (e) {}
    return undefined;
  }
  function _retryFetch(url, options) {
    if (options && typeof options === 'object' && !options.signal) {
      var t = (typeof options.timeout === 'number') ? options.timeout : 15000;
      if (t > 0) { options = Object.assign({}, options, { signal: _timeoutSignal(t) }); delete options.timeout; }
    }
    return new Promise(function (resolve, reject) {
      var attempt = 0, retries = 2, base = 400, max = 3200;
      function go() {
        _f(url, options).then(function (res) {
          if (res && (res.status === 429 || res.status === 408 || (res.status >= 500 && res.status < 600)) && attempt < retries) {
            attempt++;
            setTimeout(go, Math.min(max, base * Math.pow(2, attempt - 1)) + Math.floor(Math.random() * 150));
          } else { resolve(res); }
        }).catch(function (err) {
          if (err && err.name === "AbortError") { reject(err); return; }
          if (attempt < retries) { attempt++; setTimeout(go, Math.min(max, base * Math.pow(2, attempt - 1)) + Math.floor(Math.random() * 150)); }
          else { reject(err); }
        });
      }
      go();
    });
  }
  _retryFetch.__RETRY_WRAPPED__ = true;
  try { g.fetch = _retryFetch; } catch (e) {}
})();
var streamLabels = (function(){try{return loadLocal0()}catch(e){return null}})();
var buildStreamLabel = streamLabels ? streamLabels.buildStreamLabel : function(s,pn) {
 var q = s.quality||"HD", sr = s.serverName||s.serverLabel||s.servername||"";
 var l = s.lang||s.language||s.audio||"Latino", r = s.isReal===true;
 return {name: pn+" - "+q+(r?" ✅":""), title: l+" - "+sr, quality: q, _resWeight:0, _sizeWeight:0};
};

const cheerio = require('cheerio');

const UA = "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120.0.0.0 Safari/537.36";
const TMDB_KEY = "439c478a771f35c05022f9feabcca01c";

// Helper functions for resolvers
function q(e, n, t) {
  let u = "0123456789abcdefghijklmnopqrstuvwxyzABCDEFGHIJKLMNOPQRSTUVWXYZ", r = (l) => {
    let a = 0;
    for (let i = 0; i < l.length; i++) {
      let s = u.indexOf(l[i]);
      if (s === -1)
        return NaN;
      a = a * n + s;
    }
    return a;
  };
  return e.replace(/\b([0-9a-zA-Z]+)\b/g, (l) => {
    let a = r(l);
    return isNaN(a) || a >= t.length ? l : t[a] && t[a] !== "" ? t[a] : l;
  });
}

function X(e, n) {
  let t = e.match(/\{[^{}]*"hls[234]"\s*:\s*"([^"]+)"[^{}]*\}/);
  if (t)
    try {
      let r = t[0].replace(/(\w+)\s*:/g, '"$1":'), l = JSON.parse(r), a = l.hls4 || l.hls3 || l.hls2;
      if (a)
        return a.startsWith("/") ? n + a : a;
    } catch (r) {
      let l = t[0].match(/"hls[234]"\s*:\s*"([^"]+\.m3u8[^"]*)"/);
      if (l) {
        let a = l[1];
        return a.startsWith("/") ? n + a : a;
      }
    }
  let u = e.match(/["']([^"']{30,}\.m3u8[^"']*)['"]/i);
  if (u) {
    let r = u[1];
    return r.startsWith("/") ? n + r : r;
  }
  return null;
}

function L(e) {
  try {
    return typeof atob != "undefined" ? atob(e) : Buffer.from(e, "base64").toString("utf8");
  } catch (n) {
    return null;
  }
}

function B(e, n) {
  try {
    let u = n.replace(/^\[|\]$/g, "").split("','").map((o) => o.replace(/^'+|'+$/g, "")).map((o) => o.replace(/[.*+?^${}()|[\]\\]/g, "\\$&")), r = "";
    for (let o of e) {
      let c = o.charCodeAt(0);
      c > 64 && c < 91 ? c = (c - 52) % 26 + 65 : c > 96 && c < 123 && (c = (c - 84) % 26 + 97), r += String.fromCharCode(c);
    }
    for (let o of u)
      r = r.replace(new RegExp(o, "g"), "_");
    r = r.split("_").join("");
    let l = L(r);
    if (!l)
      return null;
    let a = "";
    for (let o = 0; o < l.length; o++)
      a += String.fromCharCode((l.charCodeAt(o) - 3 + 256) % 256);
    let i = a.split("").reverse().join(""), s = L(i);
    return s ? JSON.parse(s) : null;
  } catch (t) {
    return console.log("[VOE] voeDecode error:", t.message), null;
  }
}

function C(e) {
  try {
    let n = e.match(/eval\(function\(p,a,c,k,e,[rd]\)\{.*?\}\s*\('([\s\S]*?)',\s*(\d+),\s*(\d+),\s*'([\s\S]*?)'\.split\('\|'\)/);
    if (!n)
      return null;
    let [, t, u, r, l] = n;
    u = parseInt(u), r = parseInt(r), l = l.split("|");
    let a = (i, s) => {
      let o = "0123456789abcdefghijklmnopqrstuvwxyz", c = "";
      for (; i > 0; )
        c = o[i % s] + c, i = Math.floor(i / s);
      return c || "0";
    };
    return t = t.replace(/\b\w+\b/g, (i) => {
      let s = parseInt(i, 36);
      return s < l.length && l[s] ? l[s] : a(s, u);
    }), t;
  } catch (n) {
    return null;
  }
}

// Resolvers
async function resolveStreamwish(embedUrl) {
    try {
        let u = embedUrl.match(/^(https?:\/\/[^/]+)/)[1];
        console.log(`[StreamWish] Resolviendo: ${embedUrl}`);
        let r = await fetch(embedUrl, { headers: { "User-Agent": UA, "Referer": "https://cinemitas.org/" } });
        if (!r.ok) throw new Error(`HTTP ${r.status}`);
        let l = await r.text();
        
        // Skip Vite SPA embeds - these require browser JS execution to load sources
        if (l.includes('id="root"') && l.includes('__vite_is_modern_browser')) {
            console.log(`[StreamWish] Skipping SPA embed (requires browser): ${embedUrl}`);
            return null;
        }
        
        let a = l.match(/file\s*:\s*["']([^"']+)["']/i);
        if (a) {
            let o = a[1];
            if (o.startsWith("/")) o = u + o;
            return { url: o, server: "StreamWish", quality: "1080p", headers: { "User-Agent": UA, Referer: u + "/" } };
        }
        let i = l.match(/eval\(function\(p,a,c,k,e,[a-z]\)\{[^}]+\}\s*\('([\s\S]+?)',\s*(\d+),\s*(\d+),\s*'([\s\S]+?)'\.split\('\|'\)/);
        if (i) {
            let o = q(i[1], parseInt(i[2]), i[4].split("|"));
            let c = X(o, u);
            if (c) return { url: c, server: "StreamWish", quality: "1080p", headers: { "User-Agent": UA, Referer: u + "/" } };
            // Also try direct m3u8 from unpacked code
            let m3 = o.match(/https?:\/\/[^"'\s\\]+\.m3u8[^"'\s\\]*/i);
            if (m3) return { url: m3[0], server: "StreamWish", quality: "1080p", headers: { "User-Agent": UA, Referer: u + "/" } };
        }
        let s = l.match(/https?:\/\/[^"'\s\\]+\.m3u8[^"'\s\\]*/i);
        if (s) {
            return { url: s[0], server: "StreamWish", quality: "1080p", headers: { "User-Agent": UA, Referer: u + "/" } };
        }
    } catch (t) {
        console.log(`[StreamWish] Error: ${t.message}`);
    }
    return null;
}

async function resolveVoe(embedUrl) {
    try {
        console.log(`[VOE] Resolviendo: ${embedUrl}`);
        let n = await fetch(embedUrl, { headers: { "User-Agent": UA, Referer: embedUrl } });
        if (!n.ok) throw new Error(`HTTP ${n.status}`);
        let t = await n.text();
        if (/permanentToken/i.test(t)) {
            let s = t.match(/window\.location\.href\s*=\s*'([^']+)'/i);
            if (s) {
                let o = await fetch(s[1], { headers: { "User-Agent": UA, Referer: embedUrl } });
                if (o.ok) t = await o.text();
            }
        }
        let u = t.match(/json">\s*\[\s*['"]([^'"]+)['"]\s*\]\s*<\/script>\s*<script[^>]*src=['"]([^'"]+)['"]/i);
        if (u) {
            let s = u[1], o = u[2].startsWith("http") ? u[2] : new URL(u[2], embedUrl).href;
            let c = await fetch(o, { headers: { "User-Agent": UA, Referer: embedUrl } });
            let p = c.ok ? await c.text() : "";
            let d = p.match(/(\[(?:'[^']{1,10}'[\s,]*){4,12}\])/i) || p.match(/(\[(?:"[^"]{1,10}"[,\s]*){4,12}\])/i);
            if (d) {
                let h = B(s, d[1]);
                if (h && (h.source || h.direct_access_url)) {
                    let g = h.source || h.direct_access_url;
                    return { url: g, server: "VOE", quality: "1080p", headers: { Referer: embedUrl } };
                }
            }
        }
        let r = /(?:mp4|hls)'\s*:\s*'([^']+)'/gi, l = /(?:mp4|hls)"\s*:\s*"([^"]+)"/gi, a = [], i;
        while ((i = r.exec(t)) !== null) a.push(i);
        while ((i = l.exec(t)) !== null) a.push(i);
        for (let s of a) {
            let o = s[1];
            if (!o) continue;
            let c = o;
            if (c.startsWith("aHR0")) {
                try { c = L(c); } catch (p) {}
            }
            return { url: c, server: "VOE", quality: "720p", headers: { Referer: embedUrl } };
        }
    } catch (n) {
        console.log(`[VOE] Error: ${n.message}`);
    }
    return null;
}

async function resolveVidhide(embedUrl) {
    try {
        console.log(`[VidHide] Resolviendo: ${embedUrl}`);
        let t = await fetch(embedUrl, { method: "GET", headers: { "User-Agent": UA, Referer: "https://cinemitas.org/" } });
        if (!t.ok) throw new Error(`HTTP ${t.status}`);
        let text = await t.text();
        let r = text.match(/eval\(function\(p,a,c,k,e,[rd]\)[\s\S]*?\.split\('\|'\)[^\)]*\)\)/);
        if (!r) {
            let m3 = text.match(/https?:\/\/[^"'\s\\]+\.m3u8[^"'\s\\]*/i);
            if (m3) return { url: m3[0], server: "VidHide", quality: "720p", headers: { Referer: embedUrl } };
            return null;
        }
        let l = C(r[0]);
        if (!l) return null;
        let a = l.match(/"hls4"\s*:\s*"([^"]+)"/), i = l.match(/"hls2"\s*:\s*"([^"]+)"/), s = a || i;
        if (!s) return null;
        let o = s[1];
        if (!o.startsWith("http")) {
            o = `${new URL(embedUrl).origin}${o}`;
        }
        let c = new URL(embedUrl).origin;
        return { url: o, server: "VidHide", quality: "1080p", headers: { "User-Agent": UA, Referer: `${c}/`, Origin: c } };
    } catch (t) {
        console.log(`[VidHide] Error: ${t.message}`);
    }
    return null;
}

async function resolveFilemoon(embedUrl) {
    try {
        console.log(`[FileMoon] Resolviendo: ${embedUrl}`);
        let res = await fetch(embedUrl, { headers: { "User-Agent": UA, Referer: "https://cinemitas.org/" } });
        if (!res.ok) throw new Error(`HTTP ${res.status}`);
        let text = await res.text();
        let evalMatch = text.match(/eval\(function\(p,a,c,k,e,[rd]\)[\s\S]*?\.split\('\|'\)[^\)]*\)\)/);
        if (evalMatch) {
            let unpacked = C(evalMatch[0]);
            if (unpacked) {
                let m3 = unpacked.match(/https?:\/\/[^"'\s\\]+\.m3u8[^"'\s\\]*/i);
                if (m3) return { url: m3[0], server: "FileMoon", quality: "1080p", headers: { "User-Agent": UA, Referer: embedUrl } };
            }
        }
        let m3 = text.match(/https?:\/\/[^"'\s]+\.m3u8[^"'\s]*/i);
        if (m3) {
            return { url: m3[0], server: "FileMoon", quality: "720p", headers: { "User-Agent": UA, Referer: embedUrl } };
        }
    } catch (err) {
        console.log(`[FileMoon] Error: ${err.message}`);
    }
    return null;
}

async function resolveCvid(embedUrl) {
    try {
        // Convert /f/ wrapper URL to /e/ actual player URL
        const playerUrl = embedUrl.replace(/\/f\//, '/e/');
        console.log(`[Cvid] Resolviendo: ${playerUrl}`);
        const r = await fetch(playerUrl, {
            headers: { "User-Agent": UA, "Referer": "https://cinemitas.org/" }
        });
        if (!r.ok) throw new Error(`HTTP ${r.status}`);
        const text = await r.text();
        const m3u8 = text.match(/https?:\/\/[^"'\s\\]+\.m3u8[^"'\s\\]*/i);
        if (m3u8) {
            return { url: m3u8[0], server: "Cvid", quality: "1080p", headers: { "User-Agent": UA, Referer: "https://cvid.lat/" } };
        }
        const mp4 = text.match(/https?:\/\/[^"'\s\\]+\.mp4[^"'\s\\]*/i);
        if (mp4) {
            return { url: mp4[0], server: "Cvid", quality: "1080p", headers: { "User-Agent": UA, Referer: "https://cvid.lat/" } };
        }
    } catch (t) {
        console.log(`[Cvid] Error: ${t.message}`);
    }
    return null;
}

async function resolveEmbed(embedUrl) {
    const u = embedUrl.toLowerCase();
    
    if (u.includes("voe.sx") || u.includes("/voe/")) {
        return resolveVoe(embedUrl);
    }
    if (u.includes("wish") || u.includes("bysezoxexe") || u.includes("vibuxer") || u.includes("hglink") || u.includes("hanerix")) {
        return resolveStreamwish(embedUrl);
    }
    if (u.includes("vidhide") || u.includes("ds2play") || u.includes("do7go") || u.includes("dintezuvio")) {
        return resolveVidhide(embedUrl);
    }
    if (u.includes("filemoon") || u.includes("fmoon")) {
        return resolveFilemoon(embedUrl);
    }
    if (u.includes("cvid.lat")) {
        return resolveCvid(embedUrl);
    }
    if (u.includes("uqload")) {
        try { const { resolveUqload } = loadLocal1(); return resolveUqload(embedUrl); }
        catch (e) { console.log("[Cinemitas] cdn_resolvers no disponible (uqload)"); return null; }
    }
    if (u.includes("goodstream")) {
        try { const { resolveGoodstream } = loadLocal1(); return resolveGoodstream(embedUrl); }
        catch (e) { console.log("[Cinemitas] cdn_resolvers no disponible (goodstream)"); return null; }
    }
    if (u.includes("vimeos")) {
        try { const { resolveVimeos } = loadLocal1(); return resolveVimeos(embedUrl); }
        catch (e) { console.log("[Cinemitas] cdn_resolvers no disponible (vimeos)"); return null; }
    }
    if (u.includes("bysezoxexe")) {
        try { const { resolveBysezoxexe } = loadLocal1(); return resolveBysezoxexe(embedUrl); }
        catch (e) { return null; }
    }
    if (u.includes("audinifer")) {
        try { const { resolveAudinifer } = loadLocal1(); return resolveAudinifer(embedUrl); }
        catch (e) { return null; }
    }
    if (u.includes("vidara")) {
        try { const { resolveVidara } = loadLocal1(); return resolveVidara(embedUrl); }
        catch (e) { return null; }
    }
    
    console.log(`[Cinemitas] No resolver found for embed: ${embedUrl}`);
    return null;
}

function slugify(title) {
    return title.normalize("NFD")
        .replace(/[\u0300-\u036f]/g, "")
        .toLowerCase()
        .replace(/&/g, "y")
        .replace(/[^a-z0-9\s-]/g, " ")
        .replace(/\s+/g, "-")
        .replace(/-+/g, "-")
        .replace(/^-|-$/g, "");
}

// Find a movie/series page via the DooPlay search (works even when slug-probing
// fails because the site's title/slug differs from the TMDB title).
async function dooSearchSite(query, mediaType) {
    if (!query) return null;
    const postType = mediaType === "movie" ? "movie" : "tvshows";
    const path = mediaType === "movie" ? "movies" : "tvshows";
    const url = `https://cinemitas.org/?dooplay=search&post_type=${postType}&s=${encodeURIComponent(query)}`;
    try {
        const res = await fetch(url, { headers: { "User-Agent": UA, "Accept": "text/html" } });
        if (!res.ok) return null;
        const html = await res.text();
        const re = new RegExp(`href="https://cinemitas\\.org/${path}/[a-z0-9-]+/"`, "i");
        const m = html.match(re);
        if (m) return m[0].replace('href="', '').replace('"', '');
    } catch (e) {
        console.log(`[Cinemitas] dooSearch error: ${e.message}`);
    }
    return null;
}

async function getTmdbTitles(tmdbId, type) {
    let titleEs = null;
    let titleOriginal = null;
    let titleEn = null;
    let year = null;
    
    try {
        const res = await fetch(`https://api.themoviedb.org/3/${type}/${tmdbId}?api_key=${TMDB_KEY}&language=es-ES`).then(r => r.json());
        titleEs = type === "movie" ? res.title : res.name;
        titleOriginal = type === "movie" ? res.original_title : res.original_name;
        const dateStr = type === "movie" ? res.release_date : res.first_air_date;
        if (dateStr) {
            year = dateStr.split("-")[0];
        }
    } catch (e) {
        console.error("[Cinemitas] TMDB es-ES error:", e.message);
    }
    
    try {
        const res = await fetch(`https://api.themoviedb.org/3/${type}/${tmdbId}?api_key=${TMDB_KEY}&language=es-MX`).then(r => r.json());
        const t = type === "movie" ? res.title : res.name;
        if (t && !/[\u3040-\u309F\u30A0-\u30FF\u4E00-\u9FFF]/.test(t)) {
            titleEs = titleEs || t;
        }
    } catch (e) {
        console.error("[Cinemitas] TMDB es-MX error:", e.message);
    }
    
    try {
        const res = await fetch(`https://api.themoviedb.org/3/${type}/${tmdbId}?api_key=${TMDB_KEY}&language=en-US`).then(r => r.json());
        titleEn = type === "movie" ? res.title : res.name;
    } catch (e) {
        console.error("[Cinemitas] TMDB en-US error:", e.message);
    }
    
    return { titleEs, titleOriginal, titleEn, year };
}

async function getStreams(tmdbId, mediaType, season, episode, title) {
    if (!tmdbId || !mediaType) {
        console.error("[Cinemitas] Missing tmdbId or mediaType");
        return [];
    }
    
    console.log(`[Cinemitas] Resolving: TMDB ${tmdbId} (${mediaType})${mediaType === 'tv' ? ` S${season}E${episode}` : ''}`);
    const timeStart = Date.now();
    
    try {
        // Step 1: Query TMDB for titles and year
        const info = await getTmdbTitles(tmdbId, mediaType);
        if (!info.titleEs && !info.titleOriginal && !info.titleEn) {
            console.log("[Cinemitas] Failed to fetch titles from TMDB.");
            return [];
        }
        
        // Generate slug candidates
        const candidates = [];
        if (info.titleEs) {
            candidates.push(slugify(info.titleEs));
            if (info.year) candidates.push(`${slugify(info.titleEs)}-${info.year}`);
        }
        if (info.titleOriginal) {
            candidates.push(slugify(info.titleOriginal));
            if (info.year) candidates.push(`${slugify(info.titleOriginal)}-${info.year}`);
        }
        if (info.titleEn) {
            candidates.push(slugify(info.titleEn));
            if (info.year) candidates.push(`${slugify(info.titleEn)}-${info.year}`);
        }
        
        // De-duplicate candidates
        const uniqueCandidates = [...new Set(candidates)];
        
        let pageUrl = "";
        let pageHtml = "";
        
        // Probe slugs to find the correct details page URL
        for (let candidate of uniqueCandidates) {
            let testUrl = mediaType === "movie" 
                ? `https://cinemitas.org/movies/${candidate}/`
                : `https://cinemitas.org/tvshows/${candidate}/`;
                
            console.log(`[Cinemitas] Probing candidate page: ${testUrl}`);
            try {
                const res = await fetch(testUrl, { headers: { "User-Agent": UA } });
                if (res.status === 200) {
                    pageHtml = await res.text();
                    pageUrl = testUrl;
                    break;
                }
            } catch (err) {
                console.log(`[Cinemitas] Probe failed for ${testUrl}: ${err.message}`);
            }
        }
        
        if (!pageUrl) {
            // Search fallback — find the movie/series page via DooPlay search
            console.log("[Cinemitas] Slug probing failed. Trying site search...");
            const searchQueries = [info.titleEs, info.titleOriginal, info.titleEn].filter(Boolean);
            for (const sq of searchQueries) {
                const searchUrl = await dooSearchSite(sq, mediaType);
                if (searchUrl) {
                    const res = await fetch(searchUrl, { headers: { "User-Agent": UA } });
                    if (res.status === 200) {
                        pageUrl = searchUrl;
                        pageHtml = await res.text();
                        console.log(`[Cinemitas] Resolved via search: ${searchUrl}`);
                        break;
                    }
                }
            }
        }
        if (!pageUrl) {
            console.log("[Cinemitas] No valid main page resolved via slug candidates or search.");
            return [];
        }
        console.log(`[Cinemitas] Resolved main page URL: ${pageUrl}`);
        
        // Step 2: For TV shows, resolve the episode page URL
        if (mediaType === "tv") {
            const slugMatch = pageUrl.match(/\/tvshows\/([^/]+)\/?/);
            const seriesSlug = slugMatch ? slugMatch[1] : null;
            
            if (!seriesSlug) {
                console.log("[Cinemitas] Could not extract series slug from page URL.");
                return [];
            }
            
            let epUrl = `https://cinemitas.org/episodes/${seriesSlug}-${season}x${episode}/`;
            console.log(`[Cinemitas] Probing predicted episode page: ${epUrl}`);
            
            try {
                let epRes = await fetch(epUrl, { headers: { "User-Agent": UA } });
                if (epRes.status === 200) {
                    pageUrl = epUrl;
                    pageHtml = await epRes.text();
                } else {
                    // Fallback: parse series page for links
                    console.log(`[Cinemitas] Predicted episode page failed. Parsing series page...`);
                    const $ = cheerio.load(pageHtml);
                    let foundUrl = null;
                    $('a[href*="/episodes/"]').each((i, el) => {
                        const href = $(el).attr('href');
                        const match = href.match(/-(\d+)x(\d+)\/?$/);
                        if (match && parseInt(match[1]) === season && parseInt(match[2]) === episode) {
                            foundUrl = href;
                            return false;
                        }
                    });
                    if (foundUrl) {
                        pageUrl = foundUrl;
                        console.log(`[Cinemitas] Found episode page via series parsing: ${pageUrl}`);
                        pageHtml = await fetch(pageUrl, { headers: { "User-Agent": UA } }).then(r => r.text());
                    } else {
                        console.log(`[Cinemitas] Episode S${season}E${episode} not found on series page.`);
                        return [];
                    }
                }
            } catch (err) {
                console.log(`[Cinemitas] TV resolution error: ${err.message}`);
                return [];
            }
        }
        
        // Step 3: Extract player options from page HTML
        const $ = cheerio.load(pageHtml);
        const options = [];
        $('.dooplay_player_option').each((i, el) => {
            const dataPost = $(el).attr('data-post');
            const dataNume = $(el).attr('data-nume');
            const dataType = $(el).attr('data-type');
            const lang = $(el).text().trim() || "Latino";
            if (dataPost && dataNume && dataType) {
                options.push({ dataPost, dataNume, dataType, lang });
            }
        });
        
        console.log(`[Cinemitas] Found ${options.length} player options`);
        const ajaxUrl = "https://cinemitas.org/wp-admin/admin-ajax.php";
        const streams = [];
        
        // Step 4: Fetch embed URLs and resolve them
        for (let opt of options) {
            try {
                console.log(`[Cinemitas] Resolving option ${opt.dataNume} (${opt.lang})...`);
                const payload = new URLSearchParams({
                    action: "doo_player_ajax",
                    post: opt.dataPost,
                    nume: opt.dataNume,
                    type: opt.dataType
                }).toString();
                
                const res = await fetch(ajaxUrl, {
                    method: "POST",
                    headers: {
                        "User-Agent": UA,
                        "Referer": pageUrl,
                        "X-Requested-With": "XMLHttpRequest",
                        "Content-Type": "application/x-www-form-urlencoded"
                    },
                    body: payload
                });
                
                if (!res.ok) continue;
                const data = await res.json();
                if (data && data.embed_url) {
                    let embedUrl = data.embed_url;
                    
                    // Some AJAX responses return a full <iframe> HTML tag — extract the src attribute
                    if (embedUrl.trim().startsWith('<')) {
                        const srcMatch = embedUrl.match(/src=["']([^"']+)["']/);
                        if (srcMatch) {
                            embedUrl = srcMatch[1];
                            console.log(`[Cinemitas] Extracted src from iframe HTML: ${embedUrl}`);
                        } else {
                            console.log(`[Cinemitas] Could not extract src from iframe response, skipping`);
                            continue;
                        }
                    }
                    
                    console.log(`[Cinemitas] Got embed URL: ${embedUrl}`);
                    const resolved = await resolveEmbed(embedUrl);
                    if (resolved && resolved.url) {
                        streams.push({
                            name: "Cinemitas",
                            title: `${resolved.quality || "1080p"} \xB7 ${opt.lang} \xB7 ${resolved.server}`,
                            url: resolved.url,
                            quality: resolved.quality || "1080p",
                            headers: resolved.headers || {}
                        });
                    } else if (embedUrl.startsWith("http")) {
                        // Deja el embed como isEmbed para que Nuvio lo abra/resuelva (no se descarta)
                        streams.push({
                            name: "Cinemitas",
                            title: `${opt.lang} \xB7 Reproductor`,
                            url: embedUrl,
                            quality: "HD",
                            isEmbed: true,
                            headers: { "User-Agent": UA, Referer: pageUrl }
                        });
                        console.log(`[Cinemitas] Embed fallback (isEmbed): ${embedUrl.slice(0, 70)}`);
                    }
                }
            } catch (err) {
                console.log(`[Cinemitas] Error resolving option ${opt.dataNume}: ${err.message}`);
            }
        }
        
        const timeElapsed = ((Date.now() - timeStart) / 1000).toFixed(2);
        console.log(`[Cinemitas] Resolved ${streams.length} stream(s) in ${timeElapsed}s`);
        // Keep only playable sources: drop un-resolved embeds (won't play in Nuvio)
        // and direct URLs that are dead (403/404, expirado/hotlink).
        const isPlayableUrl = (u) => { const s2 = (u || '').toLowerCase(); return /\.m3u8(\?|$)/.test(s2) || /\.mp4(\?|$)/.test(s2) || /\.mpd(\?|$)/.test(s2) || /\/hls2?\//.test(s2) || /\/master\.m3u8/.test(s2); };
        const filtered = [];
        for (const s of streams) {
          if (s.isEmbed) { console.log(`[Cinemitas] Drop embed (no resuelto): ${(s.url || '').slice(0, 60)}`); continue; }
          if (!s.url || !isPlayableUrl(s.url)) { filtered.push(s); continue; }
          let ok = false, status = 0;
          try {
            const method = /\.m3u8(\?|$)/.test(s.url) ? 'GET' : 'HEAD';
            const rr = await fetch(s.url, { method, headers: { 'User-Agent': UA, 'Range': 'bytes=0-0', ...(s.headers || {}) }, redirect: 'follow' });
            status = rr.status;
            ok = rr.ok || rr.status === 206;
          } catch (e) {}
          if (ok && status >= 200 && status < 400) filtered.push(s);
          else console.log(`[Cinemitas] Drop dead stream (${status}): ${(s.url || '').slice(0, 60)}`);
        }
        console.log(`[Cinemitas] Playable streams: ${filtered.length} (de ${streams.length})`);
        return filtered;

    } catch (e) {
        console.error("[Cinemitas] Error in getStreams:", e.message);
        return [];
    }
}

module.exports = { getStreams };

/* Nuvio cannot play isEmbed entries (embed pages, not media files): never
 * return them. Direct m3u8/mp4 streams are unaffected. */
(function () {
  var _nuvioOrig = module.exports.getStreams;
  if (typeof _nuvioOrig !== 'function' || _nuvioOrig.__NO_EMBED__) return;
  var wrapped = function () {
    var args = arguments, self = this;
    return Promise.resolve(_nuvioOrig.apply(self, args)).then(function (r) {
      return Array.isArray(r) ? r.filter(function (s) { return !(s && s.isEmbed === true); }) : r;
    });
  };
  wrapped.__NO_EMBED__ = true;
  module.exports.getStreams = wrapped;
})();
/* Nuvio cannot play embed pages or isEmbed entries — return media URLs only. */
(function () {
  if (typeof module === 'undefined' || !module.exports) return;
  var _nuvioOrig = module.exports.getStreams;
  if (typeof _nuvioOrig !== 'function' || _nuvioOrig.__DIRECT_ONLY__) return;
  var EMBED_HOST = /(voe\.sx|voe\.|streamwish|strwish|hlswish|awish|wishfast|embedwish|hanerix|filemoon|moonembed|bysesukior|bysesukop|vidhide|minochinos|dintezuvio|morencius|movearnpre|luluvdo|uqload|doodstream|dood\.|ds2play|mixdrop|streamtape|waaw|goodstream|vimeos|fastream|mp4upload|ok\.ru|okcdn|odnoklassniki|embed69|dramiyos|premilkyway|vidmoly|supervideo|streamlare|vibuxer|hglink|dhcplay|filelions|vidnest|dropcdn|barmonrey|rpmvid|vidsrc|playmogo|embedseek|tplayer|vidsonic|vidsuper|primeload|fkplayer|embedshortener|paulinito|zilla-networks|acek-cdn|cloudwindow-route|mega\.nz|mega\.co\.nz)/i;
  var DIRECT_EXT = /\.(m3u8|mp4|ts|mkv|webm|m4v|mov)(\?|#|$)/i;
  var MEDIA_PATH = /(\/m3u8\/|\/hls\/|\/hls2\/|master\.m3u8|playlist\.m3u8|video\.m3u8|\.urlset\/|\/manifest)/i;
  var isPlayable = function (s) {
    if (!s || s.isEmbed === true) return false;
    var u = String(s.url || '');
    if (!/^https?:\/\//i.test(u)) return false;      // no magnet:, no local paths
    if (DIRECT_EXT.test(u) || MEDIA_PATH.test(u)) return true;
    return !EMBED_HOST.test(u);
  };
  // Some CDNs reject a Referer while accepting the bare URL (vimeos family);
  // mp4upload wants its own direct URL as Referer.
  var fixHeaders = function (s) {
    if (!s || !s.url) return s;
    var u = String(s.url).toLowerCase();
    if (/vimeos\.|vms\.sh/.test(u)) {
      var h = {};
      for (var k in (s.headers || {})) {
        if (!/^(referer|origin)$/i.test(k)) h[k] = s.headers[k];
      }
      s.headers = h;
    } else if (/mp4upload\.com/.test(u)) {
      s.headers = Object.assign({}, s.headers || {}, { Referer: s.url });
    }
    return s;
  };
  var wrapped = function () {
    var args = arguments, self = this;
    return Promise.resolve(_nuvioOrig.apply(self, args)).then(function (r) {
      if (!Array.isArray(r)) return r;
      return r.map(fixHeaders).filter(isPlayable);
    });
  };
  wrapped.__DIRECT_ONLY__ = true;
  module.exports.getStreams = wrapped;
})();
