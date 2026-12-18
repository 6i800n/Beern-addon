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

const TMDB_API_KEY = "439c478a771f35c05022f9feabcca01c";
const BASE_URL = "https://mirandogratis.com";

const HEADERS = {
    "User-Agent": "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120.0.0.0 Safari/537.36",
    "Accept": "text/html,application/xhtml+xml,application/xml;q=0.9,*/*;q=0.8",
    "Accept-Language": "es-MX,es;q=0.9",
    "Connection": "keep-alive"
};

function cleanTitle(title) {
    if (!title) return "";
    return title
        .toLowerCase()
        .replace(/ver pelicula/g, "")
        .replace(/online/g, "")
        .replace(/\(.*?\)/g, "")
        .replace(/\[.*?\]/g, "")
        .replace(/:\s*.*?$/g, "")
        .replace(/[-_]/g, " ")
        .replace(/[^a-zA-Z0-9\sáéíóúÁÉÍÓÚñÑ]/g, "")
        .replace(/\s+/g, " ")
        .trim();
}

async function getTMDBInfo(id, type) {
    const titles = new Set();
    let year = "";
    const languages = ["es-MX", "es-ES", "en-US"];
    for (const lang of languages) {
        try {
            const url = `https://api.themoviedb.org/3/${type}/${id}?api_key=${TMDB_API_KEY}&language=${lang}`;
            const res = await fetch(url).then(r => r.json());
            const title = type === "movie" ? res.title : res.name;
            const original = type === "movie" ? res.original_title : res.original_name;
            if (title) titles.add(title);
            if (original) titles.add(original);
            if (!year) year = (res.release_date || res.first_air_date || "").substring(0, 4);
        } catch (e) { }
    }
    return titles.size > 0 ? { titles: Array.from(titles), year } : null;
}

async function search(query) {
    try {
        const url = `${BASE_URL}/?s=${encodeURIComponent(query).replace(/%20/g, "+")}`;
        const html = await fetch(url, { headers: HEADERS }).then(r => r.text());
        const matches = [];
        
        const articleRe = /<article[^>]*>([\s\S]*?)<\/article>/gi;
        let match;
        while ((match = articleRe.exec(html)) !== null) {
            const article = match[1];
            const linkMatch = /<a href="([^"]+)"/.exec(article);
            const titleMatch = /title="([^"]+)"/.exec(article);
            
            if (linkMatch && titleMatch) {
                matches.push({
                    url: linkMatch[1],
                    title: titleMatch[1]
                });
            }
        }
        return matches;
    } catch (e) {
        console.log(`[MirandoGratis] Search Error: ${e.message}`);
        return [];
    }
}

async function resolveWaaw(embedUrl) {
    try {
        const eUrl = embedUrl.replace(/\/f\//, "/e/");
        const res = await fetch(eUrl, {
            headers: { "User-Agent": HEADERS["User-Agent"], "Referer": BASE_URL + "/" }
        });
        if (!res.ok) return null;
        const html = await res.text();
        const m3 = html.match(/https?:\/\/[^\s"'<>\\]+\.m3u8[^\s"'<>\\]*/i);
        if (m3) return m3[0];
        const file = html.match(/file\s*:\s*["']([^"']+)["']/i);
        if (file) return file[1];
    } catch (e) {
    }
    return null;
}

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

function evalUnpack(script) {
    try {
        const m = script.match(/eval\(function\(p,a,c,k,e,[a-z]\)\{[\s\S]*?\}\s*\('([\s\S]+?)',\s*(\d+),\s*(\d+),\s*'([\s\S]+?)'\.split\('\|'\)/);
        if (!m) return null;
        return unpackEval(m[1], parseInt(m[2]), m[4].split("|"));
    } catch { return null; }
}

function extractDirectUrl(text) {
    let m = text.match(/(?:sources|file)\s*:\s*\[?"?(https?:\/\/[^\s"'<>\[\]]+\.m3u8[^\s"'<>\[\]]*)/i);
    if (m) return m[1];
    m = text.match(/https?:\/\/[^\s"'<>\[\]]+\.m3u8[^\s"'<>\[\]]*/i);
    if (m) return m[0];
    m = text.match(/https?:\/\/[^\s"'<>\[\]]+\.mp4[^\s"'<>\[\]]*/i);
    if (m) return m[0];
    return null;
}

async function resolveUnpackEval(url, referer) {
    try {
        const html = await fetch(url, { headers: { ...HEADERS, "Referer": referer || url } }).then(r => r.text());
        const evalMatch = html.match(/eval\s*\(\s*function\s*\(p,a,c,k,e,[dr]\)[\s\S]*?\.split\('\|'\)[^)]*\)\)/);
        if (evalMatch) {
            const unpacked = evalUnpack(evalMatch[0]);
            if (unpacked) {
                const direct = extractDirectUrl(unpacked);
                if (direct) return direct;
            }
        }
        const direct = extractDirectUrl(html);
        if (direct) return direct;
    } catch (e) {}
    return null;
}

function isMirror(url, domains) {
    const u = (url || "").toLowerCase();
    return domains.some(d => u.includes(d));
}

async function resolveEmbed(url, referer) {
    const u = url.toLowerCase();
    if (isMirror(u, ["streamwish", "vidhide", "awish", "hlswish", "hglink", "strwish",
        "embedwish", "wishfast", "sfastwish", "hanerix", "dwish", "wishembed"])) {
        try {
            const html = await fetch(url, { headers: { ...HEADERS, "Referer": referer || url } }).then(r => r.text());
            let m = html.match(/sources\s*:\s*\[([^\]]+)\]/);
            if (m) { const d = extractDirectUrl(m[1]); if (d) return d; }
            return await resolveUnpackEval(url, referer);
        } catch (e) {}
    }
    if (/voe\.(sx|to|tv|me|cc)|voex\./i.test(u)) {
        try {
            const html = await fetch(url, { headers: { ...HEADERS, "Referer": referer || url } }).then(r => r.text());
            let m = html.match(/['"]hls['"]:\s*['"](https?:[^'"]+)['"]/);
            if (m) return m[1].replace(/\\\//g, '/');
            return await resolveUnpackEval(url, referer);
        } catch (e) {}
    }
    return await resolveUnpackEval(url, referer);
}

async function extractStreams(pageUrl) {
    try {
        const html = await fetch(pageUrl, { headers: HEADERS }).then(r => r.text());
        
        const streams = [];
        const iframeRe = /<iframe[^>]+src="([^"]+)"/gi;
        let iframeMatch;
        while ((iframeMatch = iframeRe.exec(html)) !== null) {
            const embedUrl = iframeMatch[1];
            let serverName = "Unknown";
            if (embedUrl.includes('waaw')) serverName = "Waaw";
            else if (embedUrl.includes('uptostream')) serverName = "Uptostream";
            else if (embedUrl.includes('youtube')) continue; // Skip youtube trailers
            else serverName = new URL(embedUrl).hostname;
            
            let audio = 'Lat';
            if (html.includes('<strong>Audio</strong>: Español Latino')) audio = 'Lat';
            else if (html.includes('<strong>Audio</strong>: Castellano')) audio = 'Esp';
            else if (html.includes('<strong>Audio</strong>: Subtitulado')) audio = 'Vose';
            
            if (serverName === "Waaw") {
                const direct = await resolveWaaw(embedUrl);
                if (direct) {
                    streams.push({
                        provider: "MirandoGratis",
                        title: `Waaw (${audio})`,
                        url: direct,
                        quality: '720p',
                        headers: { 'Referer': embedUrl, 'User-Agent': HEADERS["User-Agent"] }
                    });
                    continue;
                }
            }

            const resolved = await resolveEmbed(embedUrl, BASE_URL);
            if (resolved) {
                streams.push({
                    name: "MirandoGratis",
                    title: `${serverName} (${audio})`,
                    url: resolved,
                    quality: '720p',
                    headers: { 'Referer': embedUrl, 'User-Agent': HEADERS["User-Agent"] }
                });
                continue;
            }

            streams.push({
                name: "MirandoGratis",
                title: `${serverName} (${audio})`,
                url: embedUrl,
                isEmbed: true // Indicate this needs resolving
            });
        }
        
        return streams;
    } catch (e) {
        console.log(`[MirandoGratis] Extract Error: ${e.message}`);
        return [];
    }
}

async function getStreams(id, type, season, episode) {
    if (type !== "movie") return []; // Site is movies only
    
    console.log(`[MirandoGratis] Resolving: ${type} ${id}`);
    const info = await getTMDBInfo(id, type);
    if (!info) return [];

    let matchedPost = null;
    for (const title of info.titles) {
        const results = await search(title);
        if (results && results.length > 0) {
            matchedPost = results.find(r => {
                const rt = cleanTitle(r.title);
                return info.titles.some(t => {
                    const ct = cleanTitle(t);
                    return rt.includes(ct) || ct.includes(rt);
                });
            });
            if (matchedPost) break;
        }
    }

    if (!matchedPost) {
        console.log("[MirandoGratis] No matching post found.");
        return [];
    }

    console.log(`[MirandoGratis] Matched: "${matchedPost.title}" -> ${matchedPost.url}`);
    return await extractStreams(matchedPost.url);
}

/* __PLAYABLE_FILTER__ */
var __filterPlayable = (function () {
  return function (sources) {
    var arr = sources || [];
    var out = [];
    for (var i = 0; i < arr.length; i++) {
      var s = arr[i];
      if (s && s.isEmbed) continue;
      if (s) out.push(s);
    }
    return out;
  };
})();
module.exports = { getStreams };
(function () {
  var _og = module.exports.getStreams;
  if (typeof _og === "function" && !_og.__PLAYABLE_WRAPPED__) {
    var _w = function () { var r = _og.apply(null, arguments); return Promise.resolve(r).then(function (s) { return __filterPlayable(s || []); }); };
    _w.__PLAYABLE_WRAPPED__ = true;
    module.exports.getStreams = _w;
  }
})();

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
