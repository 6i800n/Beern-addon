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
/* __AXIOS_SHIM__ */
var __axios = (function () {
  function encodeQuery(params) {
    if (!params) return "";
    var keys = Object.keys(params), parts = [];
    for (var i = 0; i < keys.length; i++) {
      var k = keys[i], v = params[k];
      if (v === null || v === undefined) continue;
      if (Array.isArray(v)) v = v.join(",");
      else if (typeof v === "object") v = JSON.stringify(v);
      parts.push(encodeURIComponent(k) + "=" + encodeURIComponent(v));
    }
    return parts.join("&");
  }
  function buildHeaders(resHeaders) {
    var out = Object.create(null);
    try {
      if (resHeaders && typeof resHeaders.forEach === "function") {
        resHeaders.forEach(function (v, k) {
          var key = String(k).toLowerCase();
          if (key === "set-cookie") {
            if (!out[key]) out[key] = [];
            out[key].push(v);
          } else {
            out[key] = v;
          }
        });
      }
    } catch (e) {}
    try {
      if (resHeaders && typeof resHeaders.getSetCookie === "function") {
        var sc = resHeaders.getSetCookie();
        if (sc && sc.length) out["set-cookie"] = Array.prototype.slice.call(sc);
      }
    } catch (e) {}
    var obj = Object.create(null);
    for (var key in out) obj[key] = out[key];
    obj.get = function (name) {
      var k = String(name).toLowerCase(), val = obj[k];
      if (val === undefined) return null;
      return Array.isArray(val) ? val[0] : val;
    };
    obj.has = function (name) { return obj[String(name).toLowerCase()] !== undefined; };
    return obj;
  }
  function request(config) {
    if (typeof config === "string") config = { url: config };
    config = config || {};
    return new Promise(function (resolve, reject) {
      var url = config.url;
      if (!url) { reject(new Error("Request is missing url")); return; }
      if (config.params) {
        var q = encodeQuery(config.params);
        if (q) url += (url.indexOf("?") >= 0 ? "&" : "?") + q;
      }
      var method = (config.method || "get").toUpperCase();
      var opts = { method: method };
      var headers = {};
      var h = config.headers || {};
      if (typeof h.forEach === "function") {
        h.forEach(function (v, k) { headers[String(k)] = v; });
      } else {
        for (var hk in h) if (h.hasOwnProperty(hk)) headers[hk] = h[hk];
      }
      if (config.data !== undefined && config.data !== null) {
        if (typeof config.data === "object" && !ArrayBuffer.isView(config.data)) {
          opts.body = JSON.stringify(config.data);
          if (!headers["Content-Type"] && !headers["content-type"]) headers["Content-Type"] = "application/json";
        } else if (typeof config.data === "string" || typeof config.data === "number" || typeof config.data === "boolean") {
          opts.body = config.data;
        }
      }
      opts.headers = headers;
      opts.redirect = (config.maxRedirects === 0) ? "manual" : "follow";

      var settled = false;
      var timer = null;
      if (config.timeout) {
        timer = setTimeout(function () {
          if (!settled) { settled = true; reject(new Error("timeout of " + config.timeout + "ms exceeded")); }
        }, config.timeout);
      }
      function settle(fn, val) {
        if (settled) return;
        settled = true;
        if (timer) clearTimeout(timer);
        fn(val);
      }

      var f = (typeof fetch === "function") ? fetch : null;
      if (!f) { settle(reject, new Error("fetch unavailable")); return; }

      f(url, opts).then(function (res) {
        res.text().then(function (text) {
          var status = res.status;
          var okStatus = config.validateStatus ? config.validateStatus(status) : (status >= 200 && status < 300);
          var ct = "";
          try { ct = (res.headers && res.headers.get) ? (res.headers.get("content-type") || "") : ""; } catch (e) {}
          var data = text, wantsJson;
          if (config.responseType === "json" || config.responseType === "text") {
            wantsJson = config.responseType === "json";
          } else {
            wantsJson = ct.indexOf("application/json") >= 0 || ct.indexOf("text/json") >= 0;
          }
          if (wantsJson) {
            try { data = JSON.parse(text); } catch (e) { data = text; }
          }
          var response = {
            data: data,
            status: status,
            statusText: res.statusText || "",
            headers: buildHeaders(res.headers),
            config: config,
            request: null
          };
          if (okStatus) settle(resolve, response);
          else {
            var err = new Error("Request failed with status code " + status);
            err.response = response;
            err.config = config;
            settle(reject, err);
          }
        }).catch(function (e) { settle(reject, e); });
      }).catch(function (e) { settle(reject, new Error("Network Error")); });
    });
  }
  function make(method) {
    return function (url, cfg) {
      cfg = cfg || {};
      cfg.method = method;
      cfg.url = url;
      return request(cfg);
    };
  }
  var instance = {
    request: request,
    get: make("get"),
    post: make("post"),
    put: make("put"),
    delete: make("delete"),
    head: make("head"),
    options: make("options"),
    patch: make("patch"),
    create: function () { return instance; },
    all: function (arr) { return Promise.all(arr); },
    spread: function (fn) { return function (arr) { return fn.apply(null, arr); }; },
    defaults: {},
    interceptors: { request: { use: function () {} }, response: { use: function () {} } },
    isAxiosError: function () { return false; },
    CancelToken: { source: function () { return { token: null, cancel: function () {} }; } },
    Cancel: function () {},
    AxiosError: function (m) { this.message = m; }
  };
  instance.default = instance;
  return instance;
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

const cheerio = require("cheerio");

const TMDB_KEY = "439c478a771f35c05022f9feabcca01c";
const BASE_URL = "https://cineova.site";
const UA = "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120.0.0.0 Safari/537.36";

const HEADERS = {
    "User-Agent": UA,
    "Accept": "text/html,application/xhtml+xml,application/xml;q=0.9,image/webp,image/apng,*/*;q=0.8",
    "Accept-Language": "es-ES,es;q=0.9,en;q=0.8",
    "Connection": "close"
};

const axios = __axios;

let sessionCookie = null;
async function localFetch(url, options = {}) {
    if (!sessionCookie && url.includes(BASE_URL)) {
        try {
            const r = await axios.get(BASE_URL, { headers: { "User-Agent": UA } });
            const cookies = r.headers["set-cookie"] || [];
            sessionCookie = cookies.map(c => c.split(";")[0]).join("; ");
        } catch(e) {}
    }
    
    const headers = { ...options.headers };
    if (!headers["Accept-Encoding"]) headers["Accept-Encoding"] = "gzip, deflate";
    if (sessionCookie && url.includes(BASE_URL)) {
        headers["Cookie"] = sessionCookie;
    }
    
    try {
        const res = await axios({
            method: options.method || "GET",
            url,
            headers,
            data: options.body,
            validateStatus: () => true
        });
        return {
            ok: res.status >= 200 && res.status < 300,
            status: res.status,
            text: async () => typeof res.data === "string" ? res.data : JSON.stringify(res.data),
            json: async () => typeof res.data === "string" ? JSON.parse(res.data) : res.data
        };
    } catch(e) {
        throw e;
    }
}

// Packer Unpacker Helper for resolvers
function unpackPacker(e) {
    try {
        let n = e.match(/eval\(function\(p,a,c,k,e,[rd]\)\{.*?\}\s*\('([\s\S]*?)',\s*(\d+),\s*(\d+),\s*'([\s\S]*?)'\.split\('\|'\)/);
        if (!n) return null;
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

async function resolveOkRu(embedUrl) {
    try {
        let e = await localFetch(embedUrl, {
            headers: { "User-Agent": UA, "Accept": "text/html", "Referer": "https://ok.ru/" },
            redirect: "follow"
        }).then((n) => n.text());

        if (e.includes("copyrightsRestricted") || e.includes("COPYRIGHTS_RESTRICTED") || e.includes("LIMITED_ACCESS") || e.includes("notFound") || !e.includes("urls")) {
            return null;
        }

        let cleaned = e.replace(/\\&quot;/g, '"').replace(/\\u0026/g, "&").replace(/\\/g, "");
        let r = [...cleaned.matchAll(/"name":"([^"]+)","url":"([^"]+)"/g)];
        let s = ["full", "hd", "sd", "low", "lowest"];
        let i = r.map((n) => ({ type: n[1], url: n[2] })).filter((n) => !n.type.toLowerCase().includes("mobile") && n.url.startsWith("http"));

        if (i.length === 0) return null;

        let l = i.sort((n, u) => {
            let f = s.findIndex((p) => n.type.toLowerCase().includes(p)), d = s.findIndex((p) => u.type.toLowerCase().includes(p));
            return (f === -1 ? 99 : f) - (d === -1 ? 99 : d);
        })[0];

        let c = { full: "1080p", hd: "720p", sd: "480p", low: "360p", lowest: "240p" };
        return {
            url: l.url,
            server: "OkRu",
            quality: c[l.type] || l.type,
            headers: { "User-Agent": UA, Referer: "https://ok.ru/" }
        };
    } catch (err) {
        return null;
    }
}

async function resolveFilemoon(embedUrl) {
    try {
        let res = await localFetch(embedUrl, { headers: { "User-Agent": UA, Referer: BASE_URL } });
        if (!res.ok) throw new Error(`HTTP ${res.status}`);
        let text = await res.text();
        let evalMatch = text.match(/eval\(function\(p,a,c,k,e,[rd]\)[\s\S]*?\.split\('\|'\)[^\)]*\)\)/);
        if (evalMatch) {
            let unpacked = unpackPacker(evalMatch[0]);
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
        // ignore
    }
    return null;
}

async function resolveEmbed(url) {
    const u = url.toLowerCase();
    if (u.includes("ok.ru") || u.includes("odnoklassniki")) {
        return resolveOkRu(url);
    }
    if (u.includes("filemoon") || u.includes("fmoon")) {
        return resolveFilemoon(url);
    }
    return null;
}

function cleanTitle(title) {
    if (!title) return "";
    return title.toLowerCase()
        .normalize("NFD")
        .replace(/[\u0300-\u036f]/g, "") // Remove diacritics
        .replace(/[^a-z0-9\s]/g, "")
        .replace(/\s+/g, " ")
        .trim();
}

async function getTmdbTitles(tmdbId, type) {
    let titleEsES = null;
    let titleEsMX = null;
    let titleOriginal = null;
    let titleEn = null;
    let year = null;
    
    try {
        const res = await localFetch(`https://api.themoviedb.org/3/${type}/${tmdbId}?api_key=${TMDB_KEY}&language=es-ES`).then(r => r.json());
        titleEsES = type === "movie" ? res.title : res.name;
        titleOriginal = type === "movie" ? res.original_title : res.original_name;
        const dateStr = type === "movie" ? res.release_date : res.first_air_date;
        if (dateStr) {
            year = dateStr.split("-")[0];
        }
    } catch (e) {
        console.error("[Retro Latino] TMDB es-ES error:", e.message);
    }
    
    try {
        const res = await localFetch(`https://api.themoviedb.org/3/${type}/${tmdbId}?api_key=${TMDB_KEY}&language=es-MX`).then(r => r.json());
        titleEsMX = type === "movie" ? res.title : res.name;
    } catch (e) {
        console.error("[Retro Latino] TMDB es-MX error:", e.message);
    }
    
    try {
        const res = await localFetch(`https://api.themoviedb.org/3/${type}/${tmdbId}?api_key=${TMDB_KEY}&language=en-US`).then(r => r.json());
        titleEn = type === "movie" ? res.title : res.name;
    } catch (e) {
        console.error("[Retro Latino] TMDB en-US error:", e.message);
    }
    
    return { titleEsES, titleEsMX, titleOriginal, titleEn, year };
}

function parseSearchPage($, baseUrl) {
    const list = [];
    $("a").each((i, el) => {
        const href = $(el).attr("href");
        if (!href || !href.startsWith("/") || href.length < 4) return;
        
        // Skip navigation/category links
        if (["/peliculas/", "/series/", "/animadas/", "/novedades/", "/busqueda/", "/acceso/", "/membresia.php"].some(x => href.includes(x))) {
            return;
        }
        
        const rawText = $(el).text().trim();
        if (rawText.length < 3) return;

        let year = null;
        let rating = null;
        let title = rawText;

        const match = rawText.match(/^(\d{4})\*([\d.]+)\s*(.*)/);
        if (match) {
            year = parseInt(match[1], 10);
            rating = parseFloat(match[2]);
            title = match[3].trim();
        }

        const absoluteId = href.startsWith("http") ? href : `${baseUrl}${href}`;
        list.push({
            id: absoluteId,
            title: title,
            year: year,
            rating: rating
        });
    });
    return list.filter((v, i, a) => a.findIndex(t => t.id === v.id) === i);
}

async function searchOnSite(query, type) {
    try {
        const url = `${BASE_URL}/busqueda.php?p=${encodeURIComponent(query)}&s=${type}`;
        const res = await localFetch(url, { headers: HEADERS });
        if (!res.ok) return [];
        const html = await res.text();
        const $ = cheerio.load(html);
        return parseSearchPage($, BASE_URL);
    } catch (e) {
        console.error(`[Retro Latino] Search site error for query "${query}" (type=${type}):`, e.message);
        return [];
    }
}

function cleanQueryString(q) {
    return q.replace(/[,;.:!\?]/g, "").replace(/\s+/g, " ").trim();
}

async function getStreams(tmdbId, mediaType, season, episode) {
    console.log(`[Retro Latino] Resolving: TMDB ${tmdbId} (${mediaType})${mediaType === 'tv' ? ` S${season}E${episode}` : ''}`);
    
    // Step 1: Query TMDB for titles
    const info = await getTmdbTitles(tmdbId, mediaType);
    if (!info.titleEsES && !info.titleEsMX && !info.titleOriginal && !info.titleEn) {
        console.log("[Retro Latino] Failed to fetch titles from TMDB.");
        return [];
    }

    // Generate queries
    const queries = [];
    if (info.titleEsMX) queries.push(cleanQueryString(info.titleEsMX));
    if (info.titleEsES && info.titleEsES !== info.titleEsMX) queries.push(cleanQueryString(info.titleEsES));
    if (info.titleEn) queries.push(cleanQueryString(info.titleEn));
    if (info.titleOriginal && info.titleOriginal !== info.titleEsES && info.titleOriginal !== info.titleEn) {
        queries.push(cleanQueryString(info.titleOriginal));
    }
    const uniqueQueries = [...new Set(queries)];

    let matchedContent = null;
    let bestScore = -1;
    let finalSearchType = "";

    const searchTypes = mediaType === "movie" ? ["p"] : ["s", "a"]; // series, then animadas fallback

    for (const typeParam of searchTypes) {
        for (const q of uniqueQueries) {
            console.log(`[Retro Latino] Searching query: "${q}" (type=${typeParam})`);
            const results = await searchOnSite(q, typeParam);
            console.log(`[Retro Latino] Found ${results.length} matches`);

            for (const res of results) {
                let score = 0;
                const cleanedResult = cleanTitle(res.title);

                const checkTitles = [info.titleEsMX, info.titleEsES, info.titleOriginal, info.titleEn];
                for (const t of checkTitles) {
                    if (!t) continue;
                    const cleanedT = cleanTitle(t);
                    if (cleanedResult === cleanedT) {
                        score = Math.max(score, 100);
                    } else if (cleanedResult.includes(cleanedT) || cleanedT.includes(cleanedResult)) {
                        score = Math.max(score, 50);
                    }
                }

                if (score > bestScore && score >= 40) {
                    bestScore = score;
                    matchedContent = res;
                    finalSearchType = typeParam;
                }
            }
            if (bestScore === 100) break;
        }
        if (bestScore === 100) break;
    }

    if (!matchedContent) {
        console.log("[Retro Latino] No matching content found on site.");
        return [];
    }

    console.log(`[Retro Latino] Best Match: "${matchedContent.title}" (Score: ${bestScore}) -> ${matchedContent.id}`);

    const streams = [];

    // Step 2: Resolve stream options based on type
    if (mediaType === "movie") {
        const slugMatch = matchedContent.id.match(/\/([^/]+)\/?$/);
        if (!slugMatch) return [];
        const slug = slugMatch[1];
        
        for (let idx = 0; idx < 3; idx++) {
            try {
                const payload = new URLSearchParams({ p: slug, r: String(idx) }).toString();
                const res = await localFetch(`${BASE_URL}/serv.php`, {
                    method: "POST",
                    headers: { ...HEADERS, "Content-Type": "application/x-www-form-urlencoded" },
                    body: payload
                });
                if (!res.ok) continue;
                const iframeUrl = (await res.text()).trim();
                
                if (iframeUrl && iframeUrl !== "Error" && iframeUrl !== "nada") {
                    const cleanIframe = iframeUrl.startsWith("//") ? "https:" + iframeUrl : iframeUrl;
                    const resolved = await resolveEmbed(cleanIframe);
                    if (resolved) {
                        streams.push({
                            name: "Retro Latino",
                            title: `${resolved.quality} \xB7 ${resolved.server} \xB7 Direct`,
                            url: resolved.url,
                            quality: resolved.quality,
                            headers: resolved.headers
                        });
                    } else if (!cleanIframe.includes("mega.nz") && !cleanIframe.includes("mega.co")) {
                        let server = "Mirror";
                        try { server = new URL(cleanIframe).hostname.split(".")[0]; } catch(e){}
                        server = server.charAt(0).toUpperCase() + server.slice(1);
                        streams.push({
                            name: "Retro Latino",
                            title: `${server} (Embed)`,
                            url: cleanIframe,
                            quality: "720p",
                            headers: { Referer: matchedContent.id }
                        });
                    }
                }
            } catch (err) {
                console.log(`[Retro Latino] Movie option ${idx} error: ${err.message}`);
            }
        }
    } else {
        const seriesUrl = matchedContent.id;
        let seriesHtml = "";
        try {
            seriesHtml = await localFetch(seriesUrl, { headers: HEADERS }).then(r => r.text());
        } catch (e) {
            console.error("[Retro Latino] Failed to load series page:", e.message);
            return [];
        }

        const $ = cheerio.load(seriesHtml);
        
        let targetOnClick = null;
        let isAnimada = false;

        $("button[onclick]").each((i, el) => {
            const onclick = $(el).attr("onclick") || "";
            const match5 = onclick.match(/carga\(['"]([^'"]+)['"],\s*(\d+),\s*(\d+),\s*(\d+),\s*(\d+)\)/);
            if (match5) {
                const p_val = parseInt(match5[4], 10);
                if (p_val === season) {
                    targetOnClick = { slug: match5[1], i: match5[2], f: match5[3], p: match5[4] };
                    isAnimada = true;
                    return false;
                }
            }
            const match3 = onclick.match(/carga\(['"]([^'"]+)['"],\s*(\d+),\s*(\d+)\)/);
            if (match3) {
                const s_num = parseInt(match3[2], 10);
                if (s_num === season) {
                    targetOnClick = { slug: match3[1], season: match3[2] };
                    isAnimada = false;
                    return false;
                }
            }
        });

        if (!targetOnClick) {
            console.log(`[Retro Latino] Season ${season} not found.`);
            return [];
        }

        let vcapUrl = "";
        let payload = null;

        if (isAnimada) {
            vcapUrl = `${BASE_URL}/c/vcap.php`;
            payload = new URLSearchParams({
                s: targetOnClick.slug,
                i: targetOnClick.i,
                f: targetOnClick.f,
                p: targetOnClick.p,
                td: "00"
            }).toString();
        } else {
            vcapUrl = `${BASE_URL}/vcap.php`;
            payload = new URLSearchParams({
                s: targetOnClick.slug,
                t: targetOnClick.season,
                td: "00"
            }).toString();
        }

        let episodesText = "";
        try {
            episodesText = await localFetch(vcapUrl, {
                method: "POST",
                headers: { ...HEADERS, "Content-Type": "application/x-www-form-urlencoded" },
                body: payload
            }).then(r => r.text());
        } catch (e) {
            console.error("[Retro Latino] Failed to fetch episodes list:", e.message);
            return [];
        }

        if (episodesText.includes("≡")) {
            episodesText = episodesText.split("≡")[0];
        }
        
        const parts = episodesText.split("|");
        let matchedEpNumStr = null;

        for (let i = 1; i < parts.length; i++) {
            const part = parts[i];
            if (!part || !part.includes("┼") || !part.includes("°")) continue;

            const numTitle = part.split("┼")[0];
            const [numStr, title] = numTitle.split("°");
            const epNum = parseInt(numStr.trim(), 10);

            if (epNum === episode) {
                matchedEpNumStr = numStr.trim();
                break;
            }
        }

        if (!matchedEpNumStr) {
            console.log(`[Retro Latino] Episode ${episode} not found in Season ${season}`);
            return [];
        }

        console.log(`[Retro Latino] Matched Episode number string: "${matchedEpNumStr}"`);

        let servUrl = "";
        let servPayload = null;

        if (isAnimada) {
            servUrl = `${BASE_URL}/c/serv-s.php`;
            servPayload = new URLSearchParams({
                s: targetOnClick.slug,
                c: matchedEpNumStr,
                r: "0"
            });
        } else {
            servUrl = `${BASE_URL}/serv-s.php`;
            const epFormat = `${season}x${String(episode).padStart(2, '0')}`;
            servPayload = new URLSearchParams({
                s: targetOnClick.slug,
                t: String(season),
                c: epFormat,
                r: "0"
            });
        }

        for (let idx = 0; idx < 3; idx++) {
            try {
                servPayload.set("r", String(idx));
                const res = await localFetch(servUrl, {
                    method: "POST",
                    headers: { ...HEADERS, "Content-Type": "application/x-www-form-urlencoded" },
                    body: servPayload.toString()
                });
                if (!res.ok) continue;
                const iframeUrl = (await res.text()).trim();

                if (iframeUrl && iframeUrl !== "Error" && iframeUrl !== "nada") {
                    const cleanIframe = iframeUrl.startsWith("//") ? "https:" + iframeUrl : iframeUrl;
                    console.log(`[Retro Latino] Found Episode Stream Mirror ${idx + 1}: ${cleanIframe}`);
                    
                    const resolved = await resolveEmbed(cleanIframe);
                    if (resolved) {
                        streams.push({
                            name: "Retro Latino",
                            title: `${resolved.quality} \xB7 ${resolved.server} \xB7 Direct`,
                            url: resolved.url,
                            quality: resolved.quality,
                            headers: resolved.headers
                        });
                    } else if (!cleanIframe.includes("mega.nz") && !cleanIframe.includes("mega.co")) {
                        let server = "Mirror";
                        try { server = new URL(cleanIframe).hostname.split(".")[0]; } catch(e){}
                        server = server.charAt(0).toUpperCase() + server.slice(1);
                        streams.push({
                            name: "Retro Latino",
                            title: `${server} (Embed)`,
                            url: cleanIframe,
                            quality: "720p",
                            headers: { Referer: matchedContent.id }
                        });
                    }
                }
            } catch (err) {
                console.log(`[Retro Latino] Episode option ${idx} error: ${err.message}`);
            }
        }
    }

    console.log(`[Retro Latino] Successfully resolved ${streams.length} stream(s)`);
    return streams;
}

module.exports = { getStreams };
