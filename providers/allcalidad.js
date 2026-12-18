// AllCalidad / EliFilms: current catalog, then the legacy catalog.
const variants = [
  () => {
    const module = { exports: {} };
    ((module, exports) => {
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
(function(nativeRequire, outerModule) {
const factories = Object.create(null);
factories["elifilms.js"] = function(require,module,exports) {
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
/**
 * EliFilms provider — AllCalidad (allcalidad.cc)
 *
 * HISTORY: the 2026-10-27 PHP2Shell patch (CVE-2026-109618/109619) killed the
 * old WP stack behind allcalidad.re (Cloudflare 522). The brand now serves the
 * "imnest" React theme from allcalidad.cc; its REST API moved from
 * /api/rest/ to /api/rest/v1/ and changed shape. Verified live endpoints:
 *
 *   GET /api/rest/v1/search?q=<query>&page=1
 *       -> { items:[{catalog_item_id, kind:"movie"|"serie", slug, title,
 *                    tmdb_id, year, url, poster_path, ...}], pagination, q }
 *   GET /api/rest/v1/content/<kind>/<slug>            (kind = movie | serie)
 *       -> { item:{ player_url, tmdb_id, ... }, cast, crew, overview, related }
 *   GET /api/rest/v1/episodes?item_id=<catalog_item_id>&season=<n>
 *       -> { episodes:[{ season, episode, player_url, playable, title }], cursor }
 *
 * Playback chain (all server-rendered, no embed page ever handed to Nuvio):
 *   item.player_url = https://videoapp.mov/e/movie/<tmdb>
 *                     https://videoapp.mov/e/tv/<tmdb>/<season>/<episode>
 *     -> fetch that page, read <iframe src="https://vimeos.net/embed-*.html?cf=JWT">
 *     -> fetch the vimeos embed; it inlines
 *          window.VIDAPI_CF_STREAM_RESPONSE = {data:{stream_urls:["<master.m3u8>"]}}
 *     -> master.m3u8 is a real HLS manifest (#EXTM3U) with 480p/720p variants.
 *
 * Supports: movies, TV shows.
 */
var streamLabels = (function(){try{return loadLocal0()}catch(e){return null}})();
var buildStreamLabel = streamLabels ? streamLabels.buildStreamLabel : function(s,pn) {
 var q = s.quality||"HD", sr = s.serverName||s.serverLabel||s.servername||"";
 var l = s.lang||s.language||s.audio||"Latino", r = s.isReal===true;
  return {name: pn+" - "+q+(r?" ✅":""), title: l+" - "+sr, quality: q, _resWeight:0, _sizeWeight:0};
};

const TMDB_API_KEY = "439c478a771f35c05022f9feabcca01c";
const HOST = "https://allcalidad.cc";
const API = `${HOST}/api/rest/v1`;
const USER_AGENT = "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/126.0.0.0 Safari/537.36";

const API_HEADERS = {
    "User-Agent": USER_AGENT,
    "Accept": "application/json, text/plain, */*",
    "Referer": HOST + "/",
    "Origin": HOST
};

const PAGE_HEADERS = {
    "User-Agent": USER_AGENT,
    "Accept": "text/html,application/xhtml+xml,application/xml;q=0.9,*/*;q=0.8",
    "Accept-Language": "es-MX,es;q=0.9,en;q=0.8",
    "Referer": HOST + "/"
};

// ---------------------------------------------------------------------------
// Small helpers
// ---------------------------------------------------------------------------

function originOf(url) {
    try { return new URL(url).origin; } catch (e) { return HOST; }
}

function normalizeTitle(value) {
    return String(value || "")
        .normalize("NFD").replace(/[\u0300-\u036f]/g, "")
        .toLowerCase()
        .replace(/\(.*?\)|\[.*?\]/g, " ")
        .replace(/[^a-z0-9]+/g, " ")
        .trim();
}

async function fetchText(url, headers) {
    try {
        const res = await fetch(url, { headers: headers || PAGE_HEADERS, redirect: "follow" });
        if (!res || !res.ok) {
            console.log(`[EliFilms] HTTP ${res && res.status} for ${url}`);
            return null;
        }
        return await res.text();
    } catch (e) {
        console.log(`[EliFilms] Fetch error (${url}): ${e.message}`);
        return null;
    }
}

async function fetchJson(url, headers) {
    try {
        const res = await fetch(url, { headers: headers || API_HEADERS, redirect: "follow" });
        if (!res || !res.ok) {
            console.log(`[EliFilms] HTTP ${res && res.status} for ${url}`);
            return null;
        }
        return await res.json();
    } catch (e) {
        console.log(`[EliFilms] JSON error (${url}): ${e.message}`);
        return null;
    }
}

function qualityLabel(height) {
    const h = parseInt(height, 10) || 0;
    if (h >= 2160) return "4K";
    if (h >= 1080) return "1080p";
    if (h >= 720) return "720p";
    if (h >= 480) return "480p";
    if (h > 0) return `${h}p`;
    return "HD";
}

// Max resolution advertised by a master playlist (label only — never a gate).
async function manifestQuality(url, headers) {
    try {
        const res = await fetch(url, { headers });
        if (!res || !res.ok) return null;
        const text = await res.text();
        if (!/#EXTM3U/.test(text)) return null;
        let best = 0;
        for (const line of text.split("\n")) {
            const m = line.match(/RESOLUTION=\d+x(\d+)/i);
            if (m) best = Math.max(best, parseInt(m[1], 10));
        }
        return best > 0 ? qualityLabel(best) : "HD";
    } catch (e) {
        return null;
    }
}

// ---------------------------------------------------------------------------
// TMDB — collect multiple language/original titles + year
// ---------------------------------------------------------------------------

async function getTMDBInfo(id, type) {
    const titles = new Set();
    let year = "";
    for (const lang of ["es-MX", "es-ES", "en-US"]) {
        try {
            const kind = type === "movie" ? "movie" : "tv";
            const url = `https://api.themoviedb.org/3/${kind}/${id}?api_key=${TMDB_API_KEY}&language=${lang}`;
            const res = await fetch(url, { headers: { "User-Agent": USER_AGENT } }).then(r => r.json());
            if (!res || res.success === false) continue;
            const title = type === "movie" ? res.title : res.name;
            const original = type === "movie" ? res.original_title : res.original_name;
            if (title) titles.add(title);
            if (original) titles.add(original);
            if (!year) year = (res.release_date || res.first_air_date || "").substring(0, 4);
        } catch (e) {
            console.log(`[EliFilms] TMDB error (${lang}): ${e.message}`);
        }
    }
    if (!titles.size) return null;
    const list = Array.from(titles);
    return {
        id: Number(id),
        titles: list,
        titlesNorm: list.map(normalizeTitle).filter(Boolean),
        year,
        kind: type === "tv" ? "serie" : "movie"
    };
}

// ---------------------------------------------------------------------------
// AllCalidad /api/rest/v1 catalog
// ---------------------------------------------------------------------------

async function searchCatalog(query) {
    const url = `${API}/search?q=${encodeURIComponent(query)}&page=1`;
    const json = await fetchJson(url);
    const items = json && Array.isArray(json.items) ? json.items : [];
    if (items.length) console.log(`[EliFilms] search "${query}" -> ${items.length} item(s)`);
    return items;
}

async function getContent(kind, slug) {
    if (!slug) return null;
    const json = await fetchJson(`${API}/content/${kind}/${encodeURIComponent(slug)}`);
    return json && json.item ? json.item : null;
}

async function getEpisodes(itemId, season) {
    if (!itemId) return [];
    let url = `${API}/episodes?item_id=${encodeURIComponent(itemId)}`;
    if (season !== null && season !== undefined && season !== "") url += `&season=${encodeURIComponent(season)}`;
    const json = await fetchJson(url);
    return json && Array.isArray(json.episodes) ? json.episodes : [];
}

// Score a search hit against the TMDB identity. -1 means "not a candidate".
function scoreCatalogItem(item, info) {
    if (!item || item.kind !== info.kind) return -1;
    let score = 0;
    const tmdbHit = item.tmdb_id !== null && item.tmdb_id !== undefined &&
                    Number(item.tmdb_id) === Number(info.id);
    if (tmdbHit) {
        score += 1000;
    } else {
        const title = normalizeTitle(item.title);
        if (!title) return -1;
        const exact = info.titlesNorm.includes(title);
        const loose = info.titlesNorm.some(t => t && t.length >= 3 && (title.includes(t) || t.includes(title)));
        if (exact) score += 100;
        else if (loose) score += 40;
        else return -1;
    }
    const itemYear = Number(item.year) || 0;
    const tmdbYear = Number(info.year) || 0;
    if (itemYear && tmdbYear) {
        const delta = Math.abs(itemYear - tmdbYear);
        if (delta === 0) score += 30;
        else if (delta <= 1) score += 15;
        else if (delta > 2) score -= 20;
    }
    return score;
}

async function findCatalogItems(info) {
    const queries = [];
    for (const title of info.titles) {
        const full = String(title || "").trim();
        if (full.length >= 3) queries.push(full);
        const short = full.split(/\s+/).filter(w => w.length > 1).slice(0, 3).join(" ");
        if (short.length >= 3 && short !== full) queries.push(short);
    }
    const uniqueQueries = Array.from(new Set(queries)).slice(0, 5);
    const seen = new Set();
    const scored = [];
    for (const query of uniqueQueries) {
        const items = await searchCatalog(query);
        for (const item of items) {
            const key = item.catalog_item_id || item.slug || item.url;
            if (!key || seen.has(key)) continue;
            seen.add(key);
            const score = scoreCatalogItem(item, info);
            if (score > 0) scored.push({ item, score });
        }
        // A perfect TMDB+kind hit is enough — stop querying.
        if (scored.some(s => s.score >= 1000)) break;
    }
    scored.sort((a, b) => b.score - a.score);
    return scored.map(s => s.item);
}

// ---------------------------------------------------------------------------
// Player chain: videoapp.mov  ->  vimeos.net embed  ->  master.m3u8
// ---------------------------------------------------------------------------

// Balance-aware slice of a JSON object literal starting at `start` ({).
function readBalancedObject(source, start) {
    let depth = 0;
    let inString = false;
    let escaped = false;
    for (let i = start; i < source.length; i++) {
        const ch = source[i];
        if (inString) {
            if (escaped) escaped = false;
            else if (ch === "\\") escaped = true;
            else if (ch === '"') inString = false;
            continue;
        }
        if (ch === '"') { inString = true; continue; }
        if (ch === "{") depth++;
        else if (ch === "}") {
            depth--;
            if (depth === 0) return source.slice(start, i + 1);
        }
    }
    return null;
}

// window.VIDAPI_CF_STREAM_RESPONSE = {"data":{"stream_urls":[...]}}
function extractStreamUrls(html) {
    if (!html) return [];
    const marker = html.indexOf("VIDAPI_CF_STREAM_RESPONSE");
    if (marker === -1) return [];
    const start = html.indexOf("{", marker);
    if (start === -1) return [];
    const jsonText = readBalancedObject(html, start);
    if (!jsonText) return [];
    try {
        const parsed = JSON.parse(jsonText);
        const list = parsed && parsed.data && parsed.data.stream_urls;
        return Array.isArray(list) ? list.filter(u => typeof u === "string" && /^https?:\/\//i.test(u)) : [];
    } catch (e) {
        return [];
    }
}

// Dean Edwards eval() packer decoder (legacy vimeos pages still use it).
function unpackEval(payload, radix, symtab) {
    const chars = "0123456789abcdefghijklmnopqrstuvwxyzABCDEFGHIJKLMNOPQRSTUVWXYZ";
    const unbase = (str) => {
        let result = 0;
        for (let i = 0; i < str.length; i++) {
            const pos = chars.indexOf(str[i]);
            if (pos === -1) return NaN;
            result = result * radix + pos;
        }
        return result;
    };
    return payload.replace(/\b([0-9a-zA-Z]+)\b/g, (match) => {
        const idx = unbase(match);
        if (isNaN(idx) || idx >= symtab.length) return match;
        return symtab[idx] && symtab[idx] !== "" ? symtab[idx] : match;
    });
}

function unpackPage(html) {
    if (!html) return null;
    const m = html.match(/eval\(function\(p,a,c,k,e,[a-z]\)\{[\s\S]*?\}\s*\('([\s\S]+?)',\s*(\d+),\s*(\d+),\s*'([\s\S]+?)'\.split\('\|'\)/);
    if (!m) return null;
    try {
        return unpackEval(m[1], parseInt(m[2], 10), m[4].split("|"));
    } catch (e) {
        return null;
    }
}

function firstM3u8(text) {
    if (!text) return null;
    const m = text.match(/https?:\\?\/\\?\/[^\s"'\\<]+\.m3u8[^\s"'\\<]*/i);
    if (m) return m[0].replace(/\\\//g, "/");
    const plain = text.match(/https?:\/\/[^\s"'<]+\.m3u8[^\s"'<]*/i);
    return plain ? plain[0] : null;
}

// Resolve a vimeos.net / vimeos.zip style embed page to a direct HLS URL.
// The `cf` token carries an allowed-origin list (["https://videoapp.mov",
// "https://allcalidad.cc"]); a vimeos.net or absent Referer gets a 1 KB stub
// instead of the stream payload, so the parent origin MUST be forwarded.
async function resolveVimeosEmbed(embedUrl, referer) {
    const headers = {
        "User-Agent": USER_AGENT,
        "Accept": "text/html,application/xhtml+xml,application/xml;q=0.9,*/*;q=0.8",
        "Referer": referer || (HOST + "/")
    };
    const html = await fetchText(embedUrl, headers);
    if (!html) return null;

    // 1. Current format: window.VIDAPI_CF_STREAM_RESPONSE -> data.stream_urls[]
    const streamUrls = extractStreamUrls(html);
    if (streamUrls.length) {
        for (const candidate of streamUrls) {
            const quality = await manifestQuality(candidate, {
                "User-Agent": USER_AGENT,
                "Referer": originOf(candidate) + "/"
            });
            return {
                url: candidate,
                quality: quality || "HD",
                server: "Vimeos",
                headers: { "User-Agent": USER_AGENT, "Referer": originOf(candidate) + "/" }
            };
        }
    }

    // 2. Legacy format: eval-packed jwplayer config with sources:[{file:"..."}]
    const unpacked = unpackPage(html);
    if (unpacked) {
        const candidate = firstM3u8(unpacked);
        if (candidate) {
            return {
                url: candidate,
                quality: await manifestQuality(candidate, { "User-Agent": USER_AGENT }) || "HD",
                server: "Vimeos",
                headers: { "User-Agent": USER_AGENT, "Referer": originOf(candidate) + "/" }
            };
        }
    }

    // 3. Last resort: a bare .m3u8 somewhere in the page.
    const bare = firstM3u8(html);
    if (bare) {
        return {
            url: bare,
            quality: await manifestQuality(bare, { "User-Agent": USER_AGENT }) || "HD",
            server: "Vimeos",
            headers: { "User-Agent": USER_AGENT, "Referer": originOf(bare) + "/" }
        };
    }
    return null;
}

// item.player_url -> videoapp.mov page -> vimeos embed -> direct m3u8
async function resolvePlayerUrl(playerUrl) {
    if (!playerUrl) return null;
    if (/vimeos\.(net|zip|sx|to|com)/i.test(playerUrl)) {
        return resolveVimeosEmbed(playerUrl, HOST + "/");
    }

    const html = await fetchText(playerUrl, PAGE_HEADERS);
    if (!html) return null;

    // The player page wraps the real embed in a single <iframe>.
    let frame = null;
    const frameMatch = html.match(/<iframe[^>]+src=["']([^"']+)["']/i);
    if (frameMatch) frame = frameMatch[1];
    if (!frame) {
        const direct = html.match(/https?:\/\/[^"'\s<>]*vimeos\.[a-z]+\/[^"'\s<>]+/i);
        if (direct) frame = direct[0];
    }
    if (!frame) {
        console.log("[EliFilms] Player page had no iframe/embed URL");
        return null;
    }
    frame = frame.replace(/&amp;/g, "&").replace(/\\\//g, "/");
    if (frame.startsWith("//")) frame = "https:" + frame;

    const resolved = await resolveVimeosEmbed(frame, originOf(playerUrl) + "/");
    if (!resolved) console.log(`[EliFilms] Could not resolve embed ${frame.slice(0, 120)}`);
    return resolved;
}

// ---------------------------------------------------------------------------
// getStreams — public entrypoint
// ---------------------------------------------------------------------------

function makeStream(resolved) {
    return {
        name: "EliFilms",
        title: `${resolved.quality || "HD"} · Latino · ${resolved.server || "Vimeos"}`,
        url: resolved.url,
        quality: resolved.quality || "HD",
        headers: resolved.headers || { "User-Agent": USER_AGENT }
    };
}

async function moviePlayerCandidates(item) {
    const urls = [];
    // The CMS derives the player URL from the TMDB id: /e/movie/<tmdb>.
    if (item.tmdb_id) urls.push(`https://videoapp.mov/e/movie/${item.tmdb_id}`);
    return urls;
}

async function moviePlayerFallback(item) {
    // Authoritative source when the derived URL does not resolve.
    const content = await getContent("movie", item.slug);
    return content && content.player_url ? [content.player_url] : [];
}

async function tvPlayerCandidates(item, season, episode) {
    const wantedSeason = parseInt(season, 10);
    const wantedEpisode = parseInt(episode, 10);
    const urls = [];

    // Ask for the wanted season first, then fall back to the whole list.
    for (const seasonArg of [wantedSeason, undefined]) {
        const episodes = await getEpisodes(item.catalog_item_id, seasonArg);
        const hit = episodes.find(ep =>
            parseInt(ep.season, 10) === wantedSeason &&
            parseInt(ep.episode, 10) === wantedEpisode
        );
        if (hit && hit.player_url) {
            if (hit.playable === false) {
                console.log(`[EliFilms] S${wantedSeason}E${wantedEpisode} flagged not playable`);
            }
            urls.push(hit.player_url);
            break;
        }
        if (seasonArg === wantedSeason && episodes.length) break; // season exists, episode absent
    }

    // Derived fallback: /e/tv/<tmdb>/<season>/<episode>
    if (item.tmdb_id) urls.push(`https://videoapp.mov/e/tv/${item.tmdb_id}/${wantedSeason}/${wantedEpisode}`);
    return Array.from(new Set(urls.filter(Boolean)));
}

async function getStreams(id, type, season, episode) {
    console.log(`[EliFilms] Resolving ID ${id} (${type})` + (type === "tv" ? ` S${season}E${episode}` : ""));

    const info = await getTMDBInfo(id, type);
    if (!info) {
        console.log("[EliFilms] No TMDB info.");
        return [];
    }

    const items = await findCatalogItems(info);
    if (!items.length) {
        console.log("[EliFilms] No catalog match on allcalidad.cc.");
        return [];
    }
    console.log(`[EliFilms] ${items.length} catalog candidate(s); best: "${items[0].title}" (${items[0].slug})`);

    const streams = [];
    for (const item of items.slice(0, 3)) {
        console.log(`[EliFilms] Trying "${item.title}" (${item.kind}/${item.slug})`);

        let candidates = [];
        if (item.kind === "movie") {
            candidates = await moviePlayerCandidates(item);
        } else {
            candidates = await tvPlayerCandidates(item, season, episode);
        }

        let resolved = null;
        for (const playerUrl of candidates) {
            resolved = await resolvePlayerUrl(playerUrl);
            if (resolved && resolved.url) break;
        }
        if (!resolved && item.kind === "movie") {
            for (const playerUrl of await moviePlayerFallback(item)) {
                resolved = await resolvePlayerUrl(playerUrl);
                if (resolved && resolved.url) break;
            }
        }

        if (resolved && resolved.url) {
            console.log(`[EliFilms] Playable: ${resolved.url.slice(0, 120)}`);
            streams.push(makeStream(resolved));
            if (streams.length >= 2) break;
        }
    }

    if (!streams.length) console.log("[EliFilms] No playable stream found.");
    return streams;
}

module.exports = { getStreams };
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

};
factories["stream_labels.js"] = function(require,module,exports) {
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

};
const edges = {"elifilms.js": {"./stream_labels.js": "stream_labels.js"}, "stream_labels.js": {}};
const cache = Object.create(null);
function load(id) { if (cache[id]) return cache[id].exports; const m = {exports:{}}; cache[id]=m; factories[id](function(name){return Object.prototype.hasOwnProperty.call(edges[id],name)?load(edges[id][name]):nativeRequire(name);},m,m.exports); return m.exports; }
outerModule.exports = load("elifilms.js");
})(typeof require === "function" ? require : function(n){throw new Error("Module unavailable: "+n);}, module);

    })(module, module.exports);
    return module.exports;
  },
  () => {
    const module = { exports: {} };
    ((module, exports) => {
var __defProp = Object.defineProperty;
var __getOwnPropDesc = Object.getOwnPropertyDescriptor;
var __getOwnPropNames = Object.getOwnPropertyNames;
var __hasOwnProp = Object.prototype.hasOwnProperty;
var __copyProps = (to, from, except, desc) => {
  if (from && typeof from === "object" || typeof from === "function") {
    for (let key of __getOwnPropNames(from))
      if (!__hasOwnProp.call(to, key) && key !== except)
        __defProp(to, key, { get: () => from[key], enumerable: !(desc = __getOwnPropDesc(from, key)) || desc.enumerable });
  }
  return to;
};
var __toCommonJS = (mod) => __copyProps(__defProp({}, "__esModule", { value: true }), mod);
var __async = (__this, __arguments, generator) => {
  return new Promise((resolve, reject) => {
    var fulfilled = (value) => {
      try {
        step(generator.next(value));
      } catch (e) {
        reject(e);
      }
    };
    var rejected = (value) => {
      try {
        step(generator.throw(value));
      } catch (e) {
        reject(e);
      }
    };
    var step = (x) => x.done ? resolve(x.value) : Promise.resolve(x.value).then(fulfilled, rejected);
    step((generator = generator.apply(__this, __arguments)).next());
  });
};
var allcalidad_exports = {};
__export(allcalidad_exports, {
  getStreams: () => getStreams
});
function __export(target, all) {
  for (var name in all)
    __defProp(target, name, { get: all[name], enumerable: true });
}
module.exports = __toCommonJS(allcalidad_exports);
// Indica la fuente/servidor usado junto al nombre del provider:
// "Provider (Servidor)". Si el servidor no se conoce, deja solo el nombre.
function withSourceName(base, source) {
  return source ? `${base} (${source})` : base;
}

// AllCalidad provider for Nuvio. Inspired by the CloudStream AllCalidadProvider.
// Pure JSON REST API (no HTML scraping):
// search -> episodes (tv) -> player embeds -> resolvers.
// Hermes-safe: no require(), no URL/URLSearchParams, no allSettled/any/matchAll.
var TMDB_API_KEY = "439c478a771f35c05022f9feabcca01c";
var BASE_URL = "https://allcalidad.re";
var API = BASE_URL + "/api/rest";
var UA = "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120.0.0.0 Safari/537.36";
var HEADERS = {
  "User-Agent": UA,
  "Accept": "application/json",
  "Referer": BASE_URL + "/"
};
var LANG_PRIORITY = ["LAT", "ESP", "SUB"];
var LANG_LABELS = { "LAT": "Latino", "ESP": "Español", "SUB": "Subtitulado" };
function allSettled(promises) {
  return Promise.all(promises.map(function(p) {
    return Promise.resolve(p).then(
      function(v) { return { status: "fulfilled", value: v }; },
      function(e) { return { status: "rejected", reason: e }; }
    );
  }));
}
function normalize(str) {
  return (str || "").toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g, "").replace(/[^a-z0-9\s]/g, " ").replace(/\s+/g, " ").trim();
}
function stripYearSuffix(title) {
  return (title || "").replace(/\s*\(\d{4}\)\s*$/, "").trim();
}
function scorePost(post, targets, year) {
  var best = -9999;
  var nc = normalize(stripYearSuffix(post.title));
  for (var i = 0; i < targets.length; i++) {
    var nt = normalize(targets[i]);
    if (!nt)
      continue;
    var score = 0;
    if (nc === nt)
      score += 600;
    var ct = nt.split(" ").filter(Boolean);
    var cr = nc.split(" ").filter(Boolean);
    var common = 0;
    for (var t = 0; t < ct.length; t++) {
      if (cr.indexOf(ct[t]) !== -1)
        common++;
    }
    score += common * 50;
    if (ct.length > 0 && common === ct.length) {
      var ratio = ct.length / Math.max(cr.length, 1);
      score += ratio >= 0.6 ? 500 : ratio >= 0.4 ? 250 : 80;
    }
    if (cr.length === 1 && ct.length === 1 && cr[0] !== ct[0])
      score -= 300;
    var py = (post.release_date || "").substring(0, 4);
    if (py && year) {
      if (py === year)
        score += 150;
      else
        score -= 100;
    }
    if (score > best)
      best = score;
  }
  return best;
}
// --- quality inference (string-only) ---
var TIER_MAPS = {
  vimeos: { h: "720p", n: "480p" },
  goodstream: { x: "1080p", h: "720p", n: "480p", l: "360p" },
  vidhide: { n: "720p", l: "480p" },
  streamwish: { x: "1080p", h: "1080p", n: "720p", l: "480p" },
  voe: { n: "720p", l: "360p" }
};
var TIER_PRIORITY = ["x", "o", "h", "n", "l"];
function inferQuality(url) {
  if (!url)
    return "HD";
  var tierMap = null;
  if (url.indexOf("vimeos") !== -1)
    tierMap = TIER_MAPS.vimeos;
  else if (url.indexOf("goodstream") !== -1)
    tierMap = TIER_MAPS.goodstream;
  else if (url.indexOf("cloudwindow-route") !== -1)
    tierMap = TIER_MAPS.voe;
  else if (url.indexOf("minochinos") !== -1 || url.indexOf("vidhide") !== -1 || url.indexOf("dintezuvio") !== -1)
    tierMap = TIER_MAPS.vidhide;
  else if (url.indexOf("premilkyway") !== -1 || url.indexOf("hlswish") !== -1 || url.indexOf("vibuxer") !== -1 || url.indexOf("streamwish") !== -1)
    tierMap = TIER_MAPS.streamwish;
  if (tierMap) {
    var tierMatch = url.match(/_,([a-z,]+),\.urlset/);
    if (tierMatch) {
      var tiers = tierMatch[1].split(",").filter(Boolean);
      for (var i = 0; i < TIER_PRIORITY.length; i++) {
        var t = TIER_PRIORITY[i];
        if (tiers.indexOf(t) !== -1 && tierMap[t])
          return tierMap[t];
      }
    }
  }
  var numMatch = url.match(/[_\-\/](\d{3,4})p/);
  if (numMatch)
    return numMatch[1] + "p";
  return "HD";
}
function embedQuality(embed) {
  var q = embed.quality || "";
  var m = q.match(/(\d{3,4})p/);
  if (m)
    return m[1] + "p";
  if (/full\s*hd|1080/i.test(q))
    return "1080p";
  if (/720|hd/i.test(q))
    return "HD";
  return "HD";
}
// --- host resolvers ---
function b64toString(str) {
  try {
    return atob(str);
  } catch (e) {
    return null;
  }
}
function getOrigin(u) {
  var m = (u || "").match(/^(https?:\/\/[^/]+)/i);
  return m ? m[1] : "";
}
function resolveUrl(rel, base) {
  if (!rel)
    return base;
  if (/^https?:\/\//i.test(rel))
    return rel;
  var o = getOrigin(base);
  if (!o)
    return rel;
  if (rel.charAt(0) === "/")
    return o + rel;
  var b = (base || "").split("?")[0];
  if (b.charAt(b.length - 1) !== "/")
    b = b.substring(0, b.lastIndexOf("/") + 1);
  return b + rel;
}
function voeDecode(ct, luts) {
  try {
    var rawLuts = luts.replace(/^\[|\]$/g, "").split("','").map(function(s) { return s.replace(/^'+|'+$/g, ""); });
    var escapedLuts = rawLuts.map(function(i) { return i.replace(/[.*+?^${}()|[\]\\]/g, "\\$&"); });
    var txt = "";
    for (var ci = 0; ci < ct.length; ci++) {
      var ch = ct[ci];
      var x = ch.charCodeAt(0);
      if (x > 64 && x < 91)
        x = (x - 52) % 26 + 65;
      else if (x > 96 && x < 123)
        x = (x - 84) % 26 + 97;
      txt += String.fromCharCode(x);
    }
    for (var p = 0; p < escapedLuts.length; p++)
      txt = txt.replace(new RegExp(escapedLuts[p], "g"), "_");
    txt = txt.split("_").join("");
    var decoded1 = b64toString(txt);
    if (!decoded1)
      return null;
    var step4 = "";
    for (var i = 0; i < decoded1.length; i++)
      step4 += String.fromCharCode((decoded1.charCodeAt(i) - 3 + 256) % 256);
    var finalStr = b64toString(step4.split("").reverse().join(""));
    if (!finalStr)
      return null;
    return JSON.parse(finalStr);
  } catch (e) {
    return null;
  }
}
function resolveVoe(embedUrl) {
  return __async(this, null, function* () {
    try {
      var pageResp = yield fetch(embedUrl, {
        headers: { "User-Agent": UA, "Accept": "text/html", "Referer": embedUrl },
        redirect: "follow"
      });
      if (!pageResp.ok)
        throw new Error(`HTTP ${pageResp.status}`);
      var data = yield pageResp.text();
      if (/permanentToken/i.test(data)) {
        var m2 = data.match(/window\.location\.href\s*=\s*'([^']+)'/i);
        if (m2) {
          var r2 = yield fetch(m2[1], { headers: { "User-Agent": UA, "Referer": embedUrl }, redirect: "follow" });
          if (r2.ok)
            data = yield r2.text();
        }
      }
      var rMain = data.match(/json">\s*\[\s*['"]([^'"]+)['"]\s*\]<\/script>\s*<script[^>]*src=['"]([^'"]+)['"]/i);
      if (rMain) {
        var loaderUrl = rMain[2].indexOf("http") === 0 ? rMain[2] : resolveUrl(rMain[2], embedUrl);
        var jsData = yield fetch(loaderUrl, { headers: { "User-Agent": UA, "Referer": embedUrl }, redirect: "follow" }).then(function(r) { return r.ok ? r.text() : ""; });
        var replMatch = jsData.match(/(\[(?:'[^']{1,10}'[\s,]*){4,12}\])/i) || jsData.match(/(\[(?:"[^"]{1,10}"[,\s]*){4,12}\])/i);
        if (replMatch) {
          var decoded = voeDecode(rMain[1], replMatch[1]);
          if (decoded && (decoded.source || decoded.direct_access_url)) {
            var url = decoded.source || decoded.direct_access_url;
            return { url: url, quality: inferQuality(url), headers: { Referer: embedUrl } };
          }
        }
      }
      var matches = [];
      var re1 = /(?:mp4|hls)'\s*:\s*'([^']+)'/gi;
      var re2 = /(?:mp4|hls)"\s*:\s*"([^"]+)"/gi;
      var m;
      while ((m = re1.exec(data)) !== null)
        matches.push(m[1]);
      while ((m = re2.exec(data)) !== null)
        matches.push(m[1]);
      for (var i = 0; i < matches.length; i++) {
        var url2 = matches[i];
        if (url2.indexOf("aHR0") === 0) {
          try {
            url2 = atob(url2);
          } catch (e) {
          }
        }
        return { url: url2, quality: inferQuality(url2), headers: { Referer: embedUrl } };
      }
      return null;
    } catch (err) {
      return null;
    }
  });
}
function unpackEval(payload, radix, symtab) {
  var chars = "0123456789abcdefghijklmnopqrstuvwxyzABCDEFGHIJKLMNOPQRSTUVWXYZ";
  var unbase = function(str) {
    var result = 0;
    for (var i = 0; i < str.length; i++) {
      var pos = chars.indexOf(str[i]);
      if (pos === -1)
        return NaN;
      result = result * radix + pos;
    }
    return result;
  };
  return payload.replace(/\b([0-9a-zA-Z]+)\b/g, function(match) {
    var idx = unbase(match);
    if (isNaN(idx) || idx >= symtab.length)
      return match;
    return symtab[idx] && symtab[idx] !== "" ? symtab[idx] : match;
  });
}
function resolveStreamwish(embedUrl) {
  return __async(this, null, function* () {
    try {
      var fetchUrl = embedUrl;
      if (fetchUrl.indexOf("hglink.to") !== -1)
        fetchUrl = fetchUrl.replace("hglink.to", "vibuxer.com");
      var hm = fetchUrl.match(/^(https?:\/\/[^/]+)/);
      var embedHost = hm ? hm[1] : "https://hlswish.com";
      var resp = yield fetch(fetchUrl, {
        headers: { "User-Agent": UA, "Referer": BASE_URL + "/", "Accept": "text/html" },
        redirect: "follow"
      });
      if (!resp.ok)
        throw new Error(`HTTP ${resp.status}`);
      var data = yield resp.text();
      var fileMatch = data.match(/file\s*:\s*["']([^"']+)["']/i);
      if (fileMatch) {
        var url = fileMatch[1];
        if (url.charAt(0) === "/")
          url = embedHost + url;
        return { url: url, quality: inferQuality(url), headers: { "User-Agent": UA, "Referer": embedHost + "/" } };
      }
      var packMatch = data.match(/eval\(function\(p,a,c,k,e,[a-z]\)\{[^}]+\}\s*\('([\s\S]+?)',\s*(\d+),\s*(\d+),\s*'([\s\S]+?)'\.split\('\|'\)/);
      if (packMatch) {
        var unpacked = unpackEval(packMatch[1], parseInt(packMatch[2]), packMatch[4].split("|"));
        var om = unpacked.match(/"hls[234]"\s*:\s*"([^"]+)"/);
        if (om) {
          var u2 = om[1];
          if (u2.charAt(0) === "/")
            u2 = embedHost + u2;
          return { url: u2, quality: inferQuality(u2), headers: { "User-Agent": UA, "Referer": embedHost + "/" } };
        }
      }
      var rawM3u8 = data.match(/https?:\/\/[^"'\s\\]+\.m3u8[^"'\s\\]*/i);
      if (rawM3u8)
        return { url: rawM3u8[0], quality: inferQuality(rawM3u8[0]), headers: { "User-Agent": UA, "Referer": embedHost + "/" } };
      return null;
    } catch (err) {
      return null;
    }
  });
}
function resolveVidhide(embedUrl) {
  return __async(this, null, function* () {
    try {
      var resp = yield fetch(embedUrl, {
        headers: { "User-Agent": UA, "Accept": "text/html", "Referer": BASE_URL + "/" },
        redirect: "follow"
      });
      if (!resp.ok)
        throw new Error(`HTTP ${resp.status}`);
      var html = yield resp.text();
      var evalMatch = html.match(/eval\(function\(p,a,c,k,e,[rd]\)[\s\S]*?\.split\('\|'\)[^\)]*\)\)/);
      if (!evalMatch)
        return null;
      var um = evalMatch[0].match(/eval\(function\(p,a,c,k,e,[rd]\)\{.*?\}\s*\('([\s\S]*?)',\s*(\d+),\s*(\d+),\s*'([\s\S]*?)'\.split\('\|'\)/);
      if (!um)
        return null;
      var unpacked = unpackEval(um[1], parseInt(um[2]), um[4].split("|"));
      var hls = unpacked.match(/"hls4"\s*:\s*"([^"]+)"/) || unpacked.match(/"hls2"\s*:\s*"([^"]+)"/);
      if (!hls)
        return null;
      var m3u8Url = hls[1];
      if (m3u8Url.indexOf("http") !== 0)
        m3u8Url = resolveUrl(m3u8Url, embedUrl);
      var origin = getOrigin(embedUrl);
      return {
        url: m3u8Url,
        quality: inferQuality(m3u8Url),
        headers: { "User-Agent": UA, "Referer": origin + "/", "Origin": origin }
      };
    } catch (e) {
      return null;
    }
  });
}
function resolveVimeos(embedUrl) {
  return __async(this, null, function* () {
    try {
      console.log(`[AllCalidad][Vimeos] Resolviendo: ${embedUrl}`);
      var url = embedUrl;
      if (url.indexOf("/embed-") === -1) {
        var idm = url.match(/vimeos\.net\/(?:d\/)?([^/?#]+)/i);
        if (!idm)
          return null;
        url = `https://vimeos.net/embed-${idm[1]}`;
      }
      var resp = yield fetch(url, {
        headers: { "User-Agent": UA, "Referer": "https://vimeos.net/", "Accept": "text/html" },
        redirect: "follow"
      });
      if (!resp.ok)
        throw new Error(`HTTP ${resp.status}`);
      var data = yield resp.text();
      var packMatch = data.match(/eval\(function\(p,a,c,k,e,[dr]\)\{[\s\S]+?\}\('([\s\S]+?)',(\d+),(\d+),'([\s\S]+?)'\.split\('\|'\)/);
      if (!packMatch)
        return null;
      var payload = packMatch[1];
      var radix = parseInt(packMatch[2]);
      var symtab = packMatch[4].split("|");
      var chars = "0123456789abcdefghijklmnopqrstuvwxyzABCDEFGHIJKLMNOPQRSTUVWXYZ";
      var unbase = function(str) {
        var result = 0;
        for (var i = 0; i < str.length; i++)
          result = result * radix + chars.indexOf(str[i]);
        return result;
      };
      var unpacked = payload.replace(/\b(\w+)\b/g, function(match) {
        var idx = unbase(match);
        return symtab[idx] && symtab[idx] !== "" ? symtab[idx] : match;
      });
      var m3u8Match = unpacked.match(/["']([^"']+\.m3u8[^"']*)['"]/i);
      if (!m3u8Match)
        return null;
      return {
        url: m3u8Match[1],
        quality: inferQuality(m3u8Match[1]),
        headers: { "User-Agent": UA, "Referer": "https://vimeos.net/" }
      };
    } catch (err) {
      console.log(`[AllCalidad][Vimeos] Error: ${err.message}`);
      return null;
    }
  });
}
function resolveGoodstream(embedUrl) {
  return __async(this, null, function* () {
    try {
      console.log(`[AllCalidad][GoodStream] Resolviendo: ${embedUrl}`);
      var resp = yield fetch(embedUrl, {
        headers: { "User-Agent": UA, "Referer": "https://goodstream.one", "Accept": "text/html" },
        redirect: "follow"
      });
      if (!resp.ok)
        throw new Error(`HTTP ${resp.status}`);
      var html = yield resp.text();
      var match = html.match(/file:\s*"([^"]+)"/);
      if (!match)
        return null;
      return {
        url: match[1],
        quality: inferQuality(match[1]),
        headers: { "User-Agent": UA, "Referer": embedUrl, "Origin": "https://goodstream.one" }
      };
    } catch (err) {
      console.log(`[AllCalidad][GoodStream] Error: ${err.message}`);
      return null;
    }
  });
}
function resolveMixdrop(embedUrl) {
  return __async(this, null, function* () {
    try {
      console.log(`[AllCalidad][MixDrop] Resolviendo: ${embedUrl}`);
      var resp = yield fetch(embedUrl, {
        headers: { "User-Agent": UA, "Referer": "https://mxdrop.to/", "Accept": "text/html" },
        redirect: "follow"
      });
      if (!resp.ok)
        throw new Error(`HTTP ${resp.status}`);
      var html = yield resp.text();
      var m = html.match(/eval\(function\(p,a,c,k,e,d\)\{[\s\S]*?\}\('([\s\S]*?)',(\d+),(\d+),'([\s\S]*?)'\.split\('\|'\)/);
      if (!m)
        return null;
      var p = m[1];
      var a = parseInt(m[2]);
      var c = parseInt(m[3]);
      var k = m[4].split("|");
      while (c--) {
        if (k[c])
          p = p.replace(new RegExp("\\b" + c.toString(a) + "\\b", "g"), k[c]);
      }
      var wm = p.match(/MDCore\.wurl\s*=\s*"([^"]+)"/);
      if (!wm)
        return null;
      var url = wm[1];
      if (url.indexOf("//") === 0)
        url = "https:" + url;
      else if (url.charAt(0) === "/")
        url = "https://mxdrop.to" + url;
      return { url: url, quality: inferQuality(url), headers: { "User-Agent": UA, "Referer": "https://mxdrop.to/" } };
    } catch (e) {
      console.log(`[AllCalidad][MixDrop] Error: ${e.message}`);
      return null;
    }
  });
}
function getResolver(url) {
  var low = (url || "").toLowerCase();
  if (low.indexOf("voe.sx") !== -1)
    return { fn: resolveVoe, label: "VOE" };
  if (low.indexOf("goodstream") !== -1)
    return { fn: resolveGoodstream, label: "GoodStream" };
  if (low.indexOf("vimeos") !== -1)
    return { fn: resolveVimeos, label: "Vimeos" };
  if (low.indexOf("streamwish.") !== -1 || low.indexOf("strwish.") !== -1 || low.indexOf("hlswish.") !== -1 || low.indexOf("hglink.to") !== -1 || low.indexOf("vibuxer.") !== -1)
    return { fn: resolveStreamwish, label: "StreamWish" };
  if (low.indexOf("vidhide") !== -1 || low.indexOf("filelions.") !== -1 || low.indexOf("dintezuvio.") !== -1)
    return { fn: resolveVidhide, label: "VidHide" };
  if (low.indexOf("mixdrop") !== -1)
    return { fn: resolveMixdrop, label: "MixDrop" };
  return null;
}
function langCode(label) {
  var l = (label || "").toLowerCase();
  if (l.indexOf("latino") !== -1)
    return "LAT";
  if (l.indexOf("castellano") !== -1 || l.indexOf("espa") !== -1)
    return "ESP";
  if (l.indexOf("subtitul") !== -1 || l.indexOf("sub ") !== -1)
    return "SUB";
  return "LAT";
}
// --- API ---
function apiGet(path) {
  return __async(this, null, function* () {
    var res = yield fetch(API + path, { headers: HEADERS, redirect: "follow" });
    if (!res.ok)
      throw new Error(`HTTP ${res.status}`);
    return res.json();
  });
}
function getTmdbTitles(tmdbId, mediaType) {
  return __async(this, null, function* () {
    var endpoint = mediaType === "movie" ? "movie" : "tv";
    var urls = [
      `https://api.themoviedb.org/3/${endpoint}/${tmdbId}?api_key=${TMDB_API_KEY}&language=es-MX`,
      `https://api.themoviedb.org/3/${endpoint}/${tmdbId}?api_key=${TMDB_API_KEY}&language=es-ES`,
      `https://api.themoviedb.org/3/${endpoint}/${tmdbId}?api_key=${TMDB_API_KEY}&language=en-US`
    ];
    var results = yield Promise.all(urls.map(function(u) {
      return fetch(u, { headers: { "User-Agent": UA } }).then(function(r) { return r.json(); }).catch(function() { return null; });
    }));
    var titles = [];
    var year = "";
    for (var i = 0; i < results.length; i++) {
      var data = results[i];
      if (!data)
        continue;
      var t = mediaType === "movie" ? data.title : data.name;
      var ot = mediaType === "movie" ? data.original_title : data.original_name;
      if (t && titles.indexOf(t) === -1)
        titles.push(t);
      if (ot && titles.indexOf(ot) === -1)
        titles.push(ot);
      if (!year)
        year = (data.release_date || data.first_air_date || "").substring(0, 4);
    }
    return { titles: titles, year: year };
  });
}
function hyphenate(title) {
  return normalize(title).replace(/\s+/g, "-");
}
function searchPosts(query) {
  return __async(this, null, function* () {
    try {
      var data = yield apiGet(`/search?query=${encodeURIComponent(query)}&page=1&post_type=movies,tvshows,animes&posts_per_page=24`);
      return ((data && data.data && data.data.posts) || []);
    } catch (e) {
      return [];
    }
  });
}
function processEmbed(embed) {
  return __async(this, null, function* () {
    try {
      if (!embed.url || embed.url.indexOf("http") !== 0)
        return null;
      if (embed.url.indexOf("magnet:") === 0)
        return null;
      var r = getResolver(embed.url);
      if (!r) {
        console.log(`[AllCalidad] Sin resolver: ${embed.url.substring(0, 70)}`);
        return null;
      }
      var result = yield r.fn(embed.url);
      if (!result || !result.url)
        return null;
      var langLabel = LANG_LABELS[embed.lang] || "Latino";
      var qm = (embed.quality || "").match(/(\d{3,4})p/);
      var quality = qm ? qm[1] + "p" : embedQuality(embed);
      if ((quality === "HD" || quality === "Unknown") && result.quality && result.quality !== "HD" && result.quality !== "Unknown")
        quality = result.quality;
      return {
        name: withSourceName("AllCalidad", r.label),
        title: `${quality} · ${langLabel} · ${r.label}`,
        url: result.url,
        quality: quality,
        headers: result.headers || {}
      };
    } catch (e) {
      return null;
    }
  });
}
function getPlayerEmbeds(postId) {
  return __async(this, null, function* () {
    try {
      var data = yield apiGet(`/player?post_id=${postId}&_any=1`);
      var embeds = (data && data.data && data.data.embeds) || [];
      var out = [];
      for (var i = 0; i < embeds.length; i++) {
        var e = embeds[i] || {};
        if (!e.url || e.url.indexOf("http") !== 0)
          continue;
        out.push({ url: e.url, lang: langCode(e.lang), quality: e.quality || "HD" });
      }
      return out;
    } catch (e) {
      return [];
    }
  });
}
function getStreams(tmdbId, mediaType, season, episode) {
  return __async(this, null, function* () {
    if (!tmdbId || !mediaType)
      return [];
    if (mediaType === "tv" && (!season || !episode))
      return [];
    var startTime = Date.now();
    console.log(`[AllCalidad] Buscando: TMDB ${tmdbId} (${mediaType})` + (mediaType === "tv" ? ` S${season}E${episode}` : ""));
    try {
      var wantMovie = mediaType === "movie";
      var info = yield getTmdbTitles(tmdbId, mediaType);
      if (!info.titles.length) {
        console.log("[AllCalidad] Sin títulos TMDB");
        return [];
      }
      var queries = [];
      var addQ = function(q) {
        q = (q || "").trim();
        if (q && queries.indexOf(q) === -1 && queries.length < 14)
          queries.push(q);
      };
      for (var qi = 0; qi < info.titles.length; qi++) {
        var rawT = info.titles[qi];
        addQ(rawT);
        addQ(hyphenate(rawT));
        var words = normalize(rawT).split(" ").filter(Boolean);
        if (words.length >= 2) {
          addQ(words.slice(0, 2).join(" "));
          addQ(words.slice(0, 2).join("-"));
        }
      }
      var searchResults = yield Promise.all(queries.map(function(q) { return searchPosts(q); }));
      var candidates = [];
      for (var sqi = 0; sqi < searchResults.length; sqi++) {
        var posts = searchResults[sqi];
        for (var pi = 0; pi < posts.length; pi++) {
          var p = posts[pi];
          if (!p || !p.title)
            continue;
          var type = p.type || "";
          if (wantMovie && type !== "movies")
            continue;
          if (!wantMovie && type !== "tvshows" && type !== "animes")
            continue;
          var dup = false;
          for (var di = 0; di < candidates.length; di++) {
            if (candidates[di]._id === p._id) {
              dup = true;
              break;
            }
          }
          if (!dup)
            candidates.push(p);
        }
      }
      if (!candidates.length) {
        console.log("[AllCalidad] Sin resultados en búsqueda");
        return [];
      }
      var best = null;
      var bestScore = -9999;
      for (var ci = 0; ci < candidates.length; ci++) {
        var sc = scorePost(candidates[ci], info.titles, info.year);
        if (sc > bestScore) {
          bestScore = sc;
          best = candidates[ci];
        }
      }
      if (!best || bestScore < 300) {
        console.log(`[AllCalidad] Sin match suficiente (mejor: ${bestScore})`);
        return [];
      }
      console.log(`[AllCalidad] Seleccionado: "${best.title}" score=${bestScore}`);
      var embeds = [];
      if (wantMovie) {
        embeds = yield getPlayerEmbeds(best._id);
      } else {
        var epData = null;
        try {
          epData = yield apiGet(`/episodes?post_id=${best._id}`);
        } catch (e) {
          epData = null;
        }
        var eps = (epData && epData.data) || [];
        var epId = null;
        for (var ei = 0; ei < eps.length; ei++) {
          if (parseInt(eps[ei].season_number) === parseInt(season) && parseInt(eps[ei].episode_number) === parseInt(episode)) {
            epId = eps[ei]._id;
            break;
          }
        }
        if (!epId) {
          console.log("[AllCalidad] Episodio no encontrado");
          return [];
        }
        embeds = yield getPlayerEmbeds(epId);
      }
      if (!embeds.length) {
        console.log("[AllCalidad] Sin embeds");
        return [];
      }
      console.log(`[AllCalidad] ${embeds.length} embeds`);
      var streams = [];
      for (var li = 0; li < LANG_PRIORITY.length; li++) {
        var lang = LANG_PRIORITY[li];
        var langEmbeds = embeds.filter(function(o) { return o.lang === lang; });
        if (!langEmbeds.length)
          continue;
        console.log(`[AllCalidad] Resolviendo ${langEmbeds.length} embeds (${lang})...`);
        var resolved = yield allSettled(langEmbeds.map(function(o) { return processEmbed(o); }));
        var valid = [];
        for (var vi = 0; vi < resolved.length; vi++) {
          if (resolved[vi].status === "fulfilled" && resolved[vi].value)
            valid.push(resolved[vi].value);
        }
        if (valid.length) {
          streams = valid;
          console.log(`[AllCalidad] ✓ Streams en ${lang}, omitiendo resto`);
          break;
        }
      }
      var elapsed = ((Date.now() - startTime) / 1e3).toFixed(2);
      console.log(`[AllCalidad] ✓ ${streams.length} streams en ${elapsed}s`);
      return streams;
    } catch (e) {
      console.log(`[AllCalidad] Error: ${e.message}`);
      return [];
    }
  });
}

    })(module, module.exports);
    return module.exports;
  }
];
const loaded = [];
module.exports = {
  async getStreams(...args) {
    for (let index = 0; index < variants.length; index++) {
      try {
        loaded[index] = loaded[index] || variants[index]();
        const streams = await loaded[index].getStreams(...args);
        if (Array.isArray(streams) && streams.some(stream => stream && stream.url)) {
          return streams;
        }
      } catch (error) {
        console.log("[AllCalidad] Catalog " + (index + 1) + ": " + error.message);
      }
    }
    return [];
  }
};
