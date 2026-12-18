var __defProp = Object.defineProperty;
var __getOwnPropDesc = Object.getOwnPropertyDescriptor;
var __getOwnPropNames = Object.getOwnPropertyNames;
var __getOwnPropSymbols = Object.getOwnPropertySymbols;
var __hasOwnProp = Object.prototype.hasOwnProperty;
var __propIsEnum = Object.prototype.propertyIsEnumerable;
var __defNormalProp = (obj, key, value) => key in obj ? __defProp(obj, key, { enumerable: true, configurable: true, writable: true, value }) : obj[key] = value;
var __spreadValues = (a, b) => {
  for (var prop in b || (b = {}))
    if (__hasOwnProp.call(b, prop))
      __defNormalProp(a, prop, b[prop]);
  if (__getOwnPropSymbols)
    for (var prop of __getOwnPropSymbols(b)) {
      if (__propIsEnum.call(b, prop))
        __defNormalProp(a, prop, b[prop]);
    }
  return a;
};
var __export = (target, all) => {
  for (var name in all)
    __defProp(target, name, { get: all[name], enumerable: true });
};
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
  return new Promise((resolve4, reject) => {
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
    var step = (x) => x.done ? resolve4(x.value) : Promise.resolve(x.value).then(fulfilled, rejected);
    step((generator = generator.apply(__this, __arguments)).next());
  });
};
var xupalace_exports = {};
__export(xupalace_exports, {
  getStreams: () => getStreams
});
module.exports = __toCommonJS(xupalace_exports);
var UA = "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36";
var TIER_MAPS = {
  vimeos: { h: "720p", n: "480p" },
  goodstream: { x: "1080p", h: "720p", n: "480p", l: "360p" },
  vidhide: { n: "720p", l: "480p" },
  streamwish: { x: "1080p", h: "1080p", n: "720p", l: "480p" },
  voe: { n: "720p", l: "360p" }
};
var TIER_PRIORITY = ["x", "o", "h", "n", "l"];
function getCdnTierMap(url) {
  if (url.includes("vimeos"))
    return TIER_MAPS.vimeos;
  if (url.includes("goodstream"))
    return TIER_MAPS.goodstream;
  if (url.includes("cloudwindow-route"))
    return TIER_MAPS.voe;
  if (url.includes("minochinos") || url.includes("vidhide") || url.includes("dintezuvio") || url.includes("dramiyos"))
    return TIER_MAPS.vidhide;
  if (url.includes("premilkyway") || url.includes("hlswish") || url.includes("vibuxer") || url.includes("streamwish"))
    return TIER_MAPS.streamwish;
  return null;
}
function smartQuality(_0) {
  return __async(this, arguments, function* (url, headers = {}) {
    const inferred = inferQuality(url);
    if (inferred !== "Unknown")
      return inferred;
    return yield detectQuality(url, headers);
  });
}
function inferQuality(url) {
  if (!url)
    return "Unknown";
  const tierMap = getCdnTierMap(url);
  if (tierMap) {
    const tierMatch = url.match(/_,([a-z,]+),\.urlset/);
    if (tierMatch) {
      const tiers = tierMatch[1].split(",").filter(Boolean);
      for (const t of TIER_PRIORITY) {
        if (tiers.includes(t) && tierMap[t])
          return tierMap[t];
      }
    }
  }
  const numMatch = url.match(/[_\-\/](\d{3,4})p/);
  if (numMatch)
    return numMatch[1] + "p";
  return "Unknown";
}
function normalizeResolution(width, height) {
  if (width >= 3840 || height >= 2160)
    return "4K";
  if (width >= 1920 || height >= 1080)
    return "1080p";
  if (width >= 1280 || height >= 720)
    return "720p";
  if (width >= 854 || height >= 480)
    return "480p";
  return "360p";
}
function detectQuality(_0) {
  return __async(this, arguments, function* (m3u8Url, headers = {}) {
    try {
      const res = yield fetch(m3u8Url, {
        headers: __spreadValues({ "User-Agent": UA }, headers),
        redirect: "follow"
      });
      const data = yield res.text();
      if (!data.includes("#EXT-X-STREAM-INF")) {
        const match = m3u8Url.match(/[_-](\d{3,4})p/);
        return match ? `${match[1]}p` : "Unknown";
      }
      let bestWidth = 0;
      let bestHeight = 0;
      for (const line of data.split("\n")) {
        const m = line.match(/RESOLUTION=(\d+)x(\d+)/);
        if (m) {
          const h = parseInt(m[2]);
          if (h > bestHeight) {
            bestHeight = h;
            bestWidth = parseInt(m[1]);
          }
        }
      }
      return bestHeight > 0 ? normalizeResolution(bestWidth, bestHeight) : "Unknown";
    } catch (e) {
      return "Unknown";
    }
  });
}
var UA2 = "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36";
function unpackEval(payload, radix, symtab) {
  const chars = "0123456789abcdefghijklmnopqrstuvwxyzABCDEFGHIJKLMNOPQRSTUVWXYZ";
  const unbase = (str) => {
    let result = 0;
    for (let i = 0; i < str.length; i++) {
      const pos = chars.indexOf(str[i]);
      if (pos === -1)
        return NaN;
      result = result * radix + pos;
    }
    return result;
  };
  return payload.replace(/\b([0-9a-zA-Z]+)\b/g, (match) => {
    const idx = unbase(match);
    if (isNaN(idx) || idx >= symtab.length)
      return match;
    return symtab[idx] && symtab[idx] !== "" ? symtab[idx] : match;
  });
}
function extractHlsUrl(unpacked, embedHost) {
  const objMatch = unpacked.match(/\{[^{}]*"hls[234]"\s*:\s*"([^"]+)"[^{}]*\}/);
  if (objMatch) {
    try {
      const normalized = objMatch[0].replace(/(\w+)\s*:/g, '"$1":');
      const obj = JSON.parse(normalized);
      const url = obj.hls4 || obj.hls3 || obj.hls2;
      if (url)
        return url.startsWith("/") ? embedHost + url : url;
    } catch (e) {
      const urlMatch = objMatch[0].match(/"hls[234]"\s*:\s*"([^"]+\.m3u8[^"]*)"/);
      if (urlMatch) {
        const url = urlMatch[1];
        return url.startsWith("/") ? embedHost + url : url;
      }
    }
  }
  const m3u8Match = unpacked.match(/["']([^"']{30,}\.m3u8[^"']*)['"]/i);
  if (m3u8Match) {
    const url = m3u8Match[1];
    return url.startsWith("/") ? embedHost + url : url;
  }
  return null;
}
var DOMAIN_MAP = {
  "hglink.to": "vibuxer.com"
};
function resolve(embedUrl) {
  return __async(this, null, function* () {
    var _a;
    try {
      let fetchUrl2 = embedUrl;
      for (const [from, to] of Object.entries(DOMAIN_MAP)) {
        if (fetchUrl2.includes(from)) {
          fetchUrl2 = fetchUrl2.replace(from, to);
          break;
        }
      }
      const embedHost = ((_a = fetchUrl2.match(/^(https?:\/\/[^/]+)/)) == null ? void 0 : _a[1]) || "https://hlswish.com";
      console.log(`[HLSWish] Resolviendo: ${embedUrl}`);
      if (fetchUrl2 !== embedUrl)
        console.log(`[HLSWish] \u2192 Mapped to: ${fetchUrl2}`);
      const resp = yield fetch(fetchUrl2, {
        headers: {
          "User-Agent": UA2,
          "Referer": "https://embed69.org/",
          "Origin": "https://embed69.org",
          "Accept": "text/html,application/xhtml+xml,application/xml;q=0.9,*/*;q=0.8",
          "Accept-Language": "es-MX,es;q=0.9"
        },
        redirect: "follow"
      });
      if (!resp.ok)
        throw new Error(`HTTP ${resp.status}`);
      const data = yield resp.text();
      const fileMatch = data.match(/file\s*:\s*["']([^"']+)["']/i);
      if (fileMatch) {
        let url = fileMatch[1];
        if (url.startsWith("/"))
          url = embedHost + url;
        if (url.includes("vibuxer.com/stream/")) {
          console.log(`[HLSWish] Siguiendo redirect: ${url.substring(0, 80)}...`);
          try {
            const redirectResp = yield fetch(url, {
              headers: { "User-Agent": UA2, "Referer": embedHost + "/" },
              redirect: "follow"
            });
            const finalUrl = redirectResp.url;
            if (finalUrl && finalUrl.includes(".m3u8")) {
              url = finalUrl;
            }
          } catch (e) {
          }
        }
        console.log(`[HLSWish] URL encontrada: ${url.substring(0, 80)}...`);
        return { url, quality: smartQuality(url), headers: { "User-Agent": UA2, "Referer": embedHost + "/" } };
      }
      const packMatch = data.match(
        /eval\(function\(p,a,c,k,e,[a-z]\)\{[^}]+\}\s*\('([\s\S]+?)',\s*(\d+),\s*(\d+),\s*'([\s\S]+?)'\.split\('\|'\)/
      );
      if (packMatch) {
        const unpacked = unpackEval(packMatch[1], parseInt(packMatch[2]), packMatch[4].split("|"));
        const url = extractHlsUrl(unpacked, embedHost);
        if (url) {
          console.log(`[HLSWish] URL encontrada: ${url.substring(0, 80)}...`);
          return { url, quality: smartQuality(url), headers: { "User-Agent": UA2, "Referer": embedHost + "/" } };
        }
      }
      const rawM3u8 = data.match(/https?:\/\/[^"'\s\\]+\.m3u8[^"'\s\\]*/i);
      if (rawM3u8) {
        console.log(`[HLSWish] URL encontrada: ${rawM3u8[0].substring(0, 80)}...`);
        return { url: rawM3u8[0], quality: smartQuality(rawM3u8[0]), headers: { "User-Agent": UA2, "Referer": embedHost + "/" } };
      }
      console.log("[HLSWish] No se encontr\xF3 URL");
      return null;
    } catch (err) {
      console.log(`[HLSWish] Error: ${err.message}`);
      return null;
    }
  });
}
var UA3 = "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36";
function b64toString(str) {
  try {
    if (typeof atob !== "undefined")
      return atob(str);
    return Buffer.from(str, "base64").toString("utf8");
  } catch (e) {
    return null;
  }
}
function voeDecode(ct, luts) {
  try {
    const rawLuts = luts.replace(/^\[|\]$/g, "").split("','").map((s) => s.replace(/^'+|'+$/g, ""));
    const escapedLuts = rawLuts.map((i) => i.replace(/[.*+?^${}()|[\]\\]/g, "\\$&"));
    let txt = "";
    for (let ch of ct) {
      let x = ch.charCodeAt(0);
      if (x > 64 && x < 91)
        x = (x - 52) % 26 + 65;
      else if (x > 96 && x < 123)
        x = (x - 84) % 26 + 97;
      txt += String.fromCharCode(x);
    }
    for (const pat of escapedLuts)
      txt = txt.replace(new RegExp(pat, "g"), "_");
    txt = txt.split("_").join("");
    const decoded1 = b64toString(txt);
    if (!decoded1)
      return null;
    let step4 = "";
    for (let i = 0; i < decoded1.length; i++) {
      step4 += String.fromCharCode((decoded1.charCodeAt(i) - 3 + 256) % 256);
    }
    const revBase64 = step4.split("").reverse().join("");
    const finalStr = b64toString(revBase64);
    if (!finalStr)
      return null;
    return JSON.parse(finalStr);
  } catch (e) {
    console.log("[VOE] voeDecode error:", e.message);
    return null;
  }
}
function fetchUrl(_0) {
  return __async(this, arguments, function* (url, headers = {}) {
    const resp = yield fetch(url, {
      method: "GET",
      headers: __spreadValues({
        "User-Agent": UA3,
        "Accept": "text/html,application/xhtml+xml,application/xml;q=0.9,*/*;q=0.8"
      }, headers),
      redirect: "follow"
    });
    return resp;
  });
}
function resolve2(embedUrl) {
  return __async(this, null, function* () {
    try {
      console.log(`[VOE] Resolviendo: ${embedUrl}`);
      let pageResp = yield fetchUrl(embedUrl, { Referer: embedUrl });
      if (!pageResp.ok)
        throw new Error(`HTTP ${pageResp.status}`);
      let data = yield pageResp.text();
      if (/permanentToken/i.test(data)) {
        const m2 = data.match(/window\.location\.href\s*=\s*'([^']+)'/i);
        if (m2) {
          console.log(`[VOE] Permanent token redirect -> ${m2[1]}`);
          const r2 = yield fetchUrl(m2[1], { Referer: embedUrl });
          if (r2.ok) {
            data = yield r2.text();
          }
        }
      }
      const rMain = data.match(
        /json">\s*\[\s*['"]([^'"]+)['"]\s*\]\s*<\/script>\s*<script[^>]*src=['"]([^'"]+)['"]/i
      );
      if (rMain) {
        const encodedArray = rMain[1];
        const loaderUrl = rMain[2].startsWith("http") ? rMain[2] : new URL(rMain[2], embedUrl).href;
        console.log(`[VOE] Found encoded array + loader: ${loaderUrl}`);
        const jsResp = yield fetchUrl(loaderUrl, { Referer: embedUrl });
        const jsData = jsResp.ok ? yield jsResp.text() : "";
        const replMatch = jsData.match(/(\[(?:'[^']{1,10}'[\s,]*){4,12}\])/i) || jsData.match(/(\[(?:"[^"]{1,10}"[,\s]*){4,12}\])/i);
        if (replMatch) {
          const decoded = voeDecode(encodedArray, replMatch[1]);
          if (decoded && (decoded.source || decoded.direct_access_url)) {
            const url = decoded.source || decoded.direct_access_url;
            const quality = inferQuality(url);
            console.log(`[VOE] URL encontrada: ${url.substring(0, 80)}...`);
            return { url, quality, headers: { Referer: embedUrl } };
          }
        }
      }
      const re1 = /(?:mp4|hls)'\s*:\s*'([^']+)'/gi;
      const re2 = /(?:mp4|hls)"\s*:\s*"([^"]+)"/gi;
      const matches = [];
      let m;
      while ((m = re1.exec(data)) !== null)
        matches.push(m);
      while ((m = re2.exec(data)) !== null)
        matches.push(m);
      for (const match of matches) {
        const candidate = match[1];
        if (!candidate)
          continue;
        let url = candidate;
        if (url.startsWith("aHR0")) {
          try {
            url = atob(url);
          } catch (e) {
          }
        }
        console.log(`[VOE] URL encontrada (fallback): ${url.substring(0, 80)}...`);
        return { url, quality: inferQuality(url), headers: { Referer: embedUrl } };
      }
      console.log("[VOE] No se encontr\xF3 URL");
      return null;
    } catch (err) {
      console.log(`[VOE] Error: ${err.message}`);
      return null;
    }
  });
}
var UA4 = "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36";
function unpack(packed) {
  try {
    const match = packed.match(
      /eval\(function\(p,a,c,k,e,[rd]\)\{.*?\}\s*\('([\s\S]*?)',\s*(\d+),\s*(\d+),\s*'([\s\S]*?)'\.split\('\|'\)/
    );
    if (!match)
      return null;
    let [, p, a, c, k] = match;
    a = parseInt(a);
    c = parseInt(c);
    k = k.split("|");
    const base = (num, b) => {
      const chars = "0123456789abcdefghijklmnopqrstuvwxyz";
      let result = "";
      while (num > 0) {
        result = chars[num % b] + result;
        num = Math.floor(num / b);
      }
      return result || "0";
    };
    p = p.replace(/\b\w+\b/g, (word) => {
      const num = parseInt(word, 36);
      const replacement = num < k.length && k[num] ? k[num] : base(num, a);
      return replacement;
    });
    return p;
  } catch (e) {
    return null;
  }
}
function resolve3(embedUrl) {
  return __async(this, null, function* () {
    var _a;
    try {
      console.log(`[VidHide] Resolviendo: ${embedUrl}`);
      const resp = yield fetch(embedUrl, {
        method: "GET",
        headers: {
          "User-Agent": UA4,
          "Accept": "text/html,application/xhtml+xml,application/xml;q=0.9,*/*;q=0.8",
          "Referer": "https://embed69.org/"
        },
        redirect: "follow"
      });
      if (!resp.ok)
        throw new Error(`HTTP ${resp.status}`);
      const html = yield resp.text();
      const evalMatch = html.match(/eval\(function\(p,a,c,k,e,[rd]\)[\s\S]*?\.split\('\|'\)[^\)]*\)\)/);
      if (!evalMatch) {
        console.log("[VidHide] No se encontr\xF3 bloque eval");
        return null;
      }
      const unpacked = unpack(evalMatch[0]);
      if (!unpacked) {
        console.log("[VidHide] No se pudo desempacar");
        return null;
      }
      const hls4Match = unpacked.match(/"hls4"\s*:\s*"([^"]+)"/);
      const hls2Match = unpacked.match(/"hls2"\s*:\s*"([^"]+)"/);
      const m3u8Relative = (_a = hls4Match || hls2Match) == null ? void 0 : _a[1];
      if (!m3u8Relative) {
        console.log("[VidHide] No se encontr\xF3 hls4/hls2");
        return null;
      }
      let m3u8Url = m3u8Relative;
      if (!m3u8Relative.startsWith("http")) {
        const origin2 = new URL(embedUrl).origin;
        m3u8Url = `${origin2}${m3u8Relative}`;
      }
      console.log(`[VidHide] URL encontrada: ${m3u8Url.substring(0, 80)}...`);
      const origin = new URL(embedUrl).origin;
      return {
        url: m3u8Url,
        quality: yield smartQuality(m3u8Url, { "Referer": `${origin}/` }),
        headers: {
          "User-Agent": UA4,
          "Referer": `${origin}/`,
          "Origin": origin
        }
      };
    } catch (e) {
      console.log(`[VidHide] Error: ${e.message}`);
      return null;
    }
  });
}
var TMDB_API_KEY = "439c478a771f35c05022f9feabcca01c";
var BASE_URL = "https://xupalace.org";
var UA5 = "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36";
var HTML_HEADERS = {
  "User-Agent": UA5,
  "Accept": "text/html",
  "Accept-Language": "es-MX,es;q=0.9",
  "Connection": "keep-alive"
};
var RESOLVER_MAP = {
  "hglink.to": { fn: resolve, name: "StreamWish" },
  "vibuxer.com": { fn: resolve, name: "StreamWish" },
  //'bysedikamoum.com':   { fn: resolveFilemoon, name: 'Filemoon'   },
  "voe.sx": { fn: resolve2, name: "VOE" },
  "vidhidepro.com": { fn: resolve3, name: "VidHide" },
  "vidhide.com": { fn: resolve3, name: "VidHide" },
  "dintezuvio.com": { fn: resolve3, name: "VidHide" },
  "filelions.to": { fn: resolve3, name: "VidHide" }
};
function getImdbId(tmdbId, mediaType) {
  return __async(this, null, function* () {
    try {
      const url = `https://api.themoviedb.org/3/${mediaType}/${tmdbId}/external_ids?api_key=${TMDB_API_KEY}`;
      const data = yield fetch(url, { headers: { "User-Agent": UA5 } }).then((r) => r.json());
      return data.imdb_id || null;
    } catch (e) {
      console.log(`[XuPalace] Error IMDB ID: ${e.message}`);
      return null;
    }
  });
}
function getEmbeds(imdbId, mediaType, season, episode) {
  return __async(this, null, function* () {
    try {
      let path;
      if (mediaType === "movie") {
        path = `/video/${imdbId}/`;
      } else {
        path = `/video/${imdbId}-${season}x${String(episode).padStart(2, "0")}/`;
      }
      console.log(`[XuPalace] Fetching: ${BASE_URL}${path}`);
      const html = yield fetch(`${BASE_URL}${path}`, {
        headers: HTML_HEADERS
      }).then((r) => r.text());
      const matches = [...html.matchAll(/go_to_playerVast\('(https?:\/\/[^']+)'[^)]+\)[^<]*data-lang="(\d+)"/g)];
      if (matches.length === 0) {
        const fallback = [...html.matchAll(/go_to_playerVast\('(https?:\/\/[^']+)'/g)];
        return { 0: [...new Set(fallback.map((m) => m[1]))] };
      }
      const byLang = {};
      for (const m of matches) {
        const url = m[1];
        const lang = parseInt(m[2]);
        if (!byLang[lang])
          byLang[lang] = [];
        if (!byLang[lang].includes(url))
          byLang[lang].push(url);
      }
      return byLang;
    } catch (e) {
      console.log(`[XuPalace] Error fetch: ${e.message}`);
      return {};
    }
  });
}
function getStreams(tmdbId, mediaType, season, episode) {
  return __async(this, null, function* () {
    if (!tmdbId)
      return [];
    const startTime = Date.now();
    console.log(`[XuPalace] Buscando: TMDB ${tmdbId} (${mediaType})`);
    const LANG_NAMES = { 0: "Latino", 1: "Espa\xF1ol", 2: "Subtitulado" };
    try {
      const imdbId = yield getImdbId(tmdbId, mediaType);
      if (!imdbId) {
        console.log("[XuPalace] No se encontr\xF3 IMDB ID");
        return [];
      }
      console.log(`[XuPalace] IMDB ID: ${imdbId}`);
      const byLang = yield getEmbeds(imdbId, mediaType, season, episode);
      if (Object.keys(byLang).length === 0) {
        console.log("[XuPalace] No hay embeds");
        return [];
      }
      for (const lang of [0, 1, 2]) {
        const urls = byLang[lang];
        if (!urls || urls.length === 0)
          continue;
        const langName = LANG_NAMES[lang];
        console.log(`[XuPalace] Resolviendo ${urls.length} embeds (${langName})...`);
        const results = yield Promise.allSettled(
          urls.map((url) => __async(this, null, function* () {
            try {
              const domain = new URL(url).hostname.replace("www.", "");
              const resolver = RESOLVER_MAP[domain] || { fn: NX.resolve, name: NX.serverName(url) };
              const result = yield resolver.fn(url);
              if (!result || !result.url)
                return null;
              const streamQuality = result.quality || "Unknown";
              return {
                name: "XuPalace",
                title: `${streamQuality} \xB7 ${langName} \xB7 ${resolver.name}`,
                url: result.url,
                quality: streamQuality,
                headers: result.headers || {}
              };
            } catch (err) {
              console.log(`[XuPalace] Error resolviendo URL [${url}]: ${err.message}`);
              return null;
            }
          }))
        );
        const streams = results.filter((r) => r.status === "fulfilled" && r.value).map((r) => r.value);
        if (streams.length > 0) {
          console.log(`[XuPalace] \u2713 Streams encontrados en ${langName}, omitiendo idiomas de menor prioridad`);
          const elapsed = ((Date.now() - startTime) / 1e3).toFixed(2);
          console.log(`[XuPalace] \u2713 ${streams.length} streams en ${elapsed}s`);
          return streams;
        }
      }
      console.log("[XuPalace] No se encontraron streams en ning\xFAn idioma");
      return [];
    } catch (e) {
      console.log(`[XuPalace] Error: ${e.message}`);
      return [];
    }
  });
}


/* ===================== NX Resolver Pack ===================== */
var __NXPACK = (() => {
  var __getOwnPropNames = Object.getOwnPropertyNames;
  var __commonJS = (cb, mod) => function __require() {
    try {
      return mod || (0, cb[__getOwnPropNames(cb)[0]])((mod = { exports: {} }).exports, mod), mod.exports;
    } catch (e) {
      throw mod = 0, e;
    }
  };

  // src/pack/pack.js
  var require_pack = __commonJS({
    "src/pack/pack.js"(exports, module) {
      var UA = "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/124.0.0.0 Safari/537.36";
      var TIER_MAPS = {
        vimeos: { x: "1080p", o: "1080p", h: "720p", n: "480p", l: "360p" },
        goodstream: { x: "1080p", h: "720p", n: "480p", l: "360p" },
        vidhide: { x: "1080p", h: "720p", n: "720p", l: "480p" },
        streamwish: { x: "1080p", h: "1080p", n: "720p", l: "480p" },
        voe: { n: "720p", l: "360p" },
        filemoon: { x: "1080p", h: "720p", n: "480p", l: "360p" }
      };
      var TIER_PRIORITY = ["x", "o", "h", "n", "l"];
      function tierMapFor(url) {
        var u = String(url || "").toLowerCase();
        if (u.indexOf("vimeos") >= 0) return TIER_MAPS.vimeos;
        if (u.indexOf("goodstream") >= 0) return TIER_MAPS.goodstream;
        if (u.indexOf("cloudwindow-route") >= 0 || u.indexOf("voe.") >= 0) return TIER_MAPS.voe;
        if (u.indexOf("minochinos") >= 0 || u.indexOf("vidhide") >= 0 || u.indexOf("dintezuvio") >= 0 || u.indexOf("dramiyos") >= 0) return TIER_MAPS.vidhide;
        if (u.indexOf("premilkyway") >= 0 || u.indexOf("hlswish") >= 0 || u.indexOf("vibuxer") >= 0 || u.indexOf("streamwish") >= 0) return TIER_MAPS.streamwish;
        if (u.indexOf("filemoon") >= 0 || u.indexOf("moonembed") >= 0) return TIER_MAPS.filemoon;
        return null;
      }
      function inferQuality(url) {
        if (!url) return "Unknown";
        var map = tierMapFor(url);
        if (map) {
          var tier = String(url).match(/_,([a-z,]+),\.urlset/);
          if (tier) {
            var tiers = tier[1].split(",").filter(Boolean);
            for (var i = 0; i < TIER_PRIORITY.length; i++) {
              if (tiers.indexOf(TIER_PRIORITY[i]) >= 0 && map[TIER_PRIORITY[i]]) return map[TIER_PRIORITY[i]];
            }
          }
          var single = String(url).match(/[_,\/]([a-z])\.(?:urlset|m3u8)/i);
          if (single && map[single[1].toLowerCase()]) return map[single[1].toLowerCase()];
        }
        var num = String(url).match(/[_\-\/\.](\d{3,4})p(?:[_\-\/\.]|$)/i);
        if (num) return num[1] + "p";
        if (/(?:^|[_\-\/.])2160p(?:[_\-\/.]|$)/i.test(url) || /(?:^|[_\-\/.])4k(?:[_\-\/.]|$)/i.test(url)) return "4K";
        return "Unknown";
      }
      function normalizeRes(w, h) {
        if (w >= 3840 || h >= 2160) return "4K";
        if (w >= 1920 || h >= 1080) return "1080p";
        if (w >= 1280 || h >= 720) return "720p";
        if (w >= 854 || h >= 480) return "480p";
        if (h > 0) return "360p";
        return "Unknown";
      }
      function parseMaster(data) {
        if (!data || data.indexOf("#EXT-X-STREAM-INF") < 0) return "Unknown";
        var lines = data.split("\n");
        var bestH = 0;
        var bestW = 0;
        for (var i = 0; i < lines.length; i++) {
          var m = lines[i].match(/RESOLUTION=(\d+)x(\d+)/);
          if (m) {
            var h = parseInt(m[2], 10);
            if (h > bestH) {
              bestH = h;
              bestW = parseInt(m[1], 10);
            }
          }
        }
        return bestH > 0 ? normalizeRes(bestW, bestH) : "Unknown";
      }
      function qualityOf(url, headers) {
        var guessed = inferQuality(url);
        if (guessed !== "Unknown") return Promise.resolve(guessed);
        if (!url || url.indexOf(".m3u8") < 0) return Promise.resolve("Unknown");
        return httpGet(url, headers, 12e3).then(function(r) {
          if (!r || !r.text) return "Unknown";
          return parseMaster(r.text);
        }).catch(function() {
          return "Unknown";
        });
      }
      function refOf(url, ctx, fallback) {
        if (ctx && ctx.referer) return ctx.referer;
        if (fallback) return fallback;
        return url;
      }
      function hostOf(url) {
        var m = String(url || "").match(/^https?:\/\/([^\/:?#]+)/i);
        return m ? m[1].toLowerCase().replace(/^www\./, "") : "";
      }
      function abs(u, base) {
        if (!u) return "";
        u = String(u).trim();
        if (/^https?:\/\//i.test(u)) return u;
        if (/^\/\//.test(u)) return "https:" + u;
        var origin = String(base || "").match(/^(https?:\/\/[^\/]+)/i);
        var root = origin ? origin[1] : "";
        if (u.charAt(0) === "/") return root + u;
        var path = String(base || "").replace(/[?#].*$/, "");
        path = path.replace(/\/[^\/]*$/, "/");
        return path + u;
      }
      var B64_CHARS = "ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789+/";
      function b64Binary(str) {
        var s = String(str || "").replace(/[^A-Za-z0-9+/=]/g, "");
        var out = "";
        var buffer = 0;
        var bits = 0;
        for (var i = 0; i < s.length; i++) {
          var c = s.charAt(i);
          if (c === "=") break;
          var idx = B64_CHARS.indexOf(c);
          if (idx < 0) continue;
          buffer = buffer << 6 | idx;
          bits += 6;
          if (bits >= 8) {
            bits -= 8;
            out += String.fromCharCode(buffer >> bits & 255);
          }
        }
        return out;
      }
      function b64d(str) {
        try {
          var s = String(str || "").replace(/-/g, "+").replace(/_/g, "/");
          while (s.length % 4) s += "=";
          var bin;
          if (typeof atob === "function") {
            try {
              bin = atob(s);
            } catch (e) {
              bin = b64Binary(s);
            }
          } else {
            bin = b64Binary(s);
          }
          try {
            return decodeURIComponent(bin.split("").map(function(c) {
              return "%" + ("00" + c.charCodeAt(0).toString(16)).slice(-2);
            }).join(""));
          } catch (e) {
            return bin;
          }
        } catch (e) {
          return "";
        }
      }
      function escapeRe(s) {
        return String(s).replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
      }
      function unpack(payload, radix, symtab) {
        var chars = "0123456789abcdefghijklmnopqrstuvwxyzABCDEFGHIJKLMNOPQRSTUVWXYZ";
        var unbase = function(str) {
          var result = 0;
          for (var i = 0; i < str.length; i++) {
            var pos = chars.indexOf(str.charAt(i));
            if (pos < 0) return NaN;
            result = result * radix + pos;
          }
          return result;
        };
        return String(payload).replace(/\b([0-9a-zA-Z]+)\b/g, function(match) {
          var idx = unbase(match);
          if (isNaN(idx) || idx >= symtab.length) return match;
          return symtab[idx] && symtab[idx] !== "" ? symtab[idx] : match;
        });
      }
      function unpackAll(html) {
        var out = "";
        var re = /eval\(function\(p,a,c,k,e,[dr]\)\{[\s\S]*?\}\s*\(\s*'([\s\S]*?)'\s*,\s*(\d+)\s*,\s*(\d+)\s*,\s*'([\s\S]*?)'\s*\.split\(\s*'\|'\s*\)/g;
        var m;
        while ((m = re.exec(html)) !== null) {
          try {
            out += "\n" + unpack(m[1], parseInt(m[2], 10), m[4].split("|"));
          } catch (e) {
          }
        }
        return out;
      }
      function httpGet(url, headers, timeout) {
        var opts = {
          headers: Object.assign({ "User-Agent": UA, "Accept": "text/html,application/xhtml+xml,application/xml;q=0.9,*/*;q=0.8" }, headers || {}),
          redirect: "follow"
        };
        var p = fetch(url, opts).then(function(res) {
          return res.text().then(function(text) {
            return { status: res.status, ok: res.ok, url: res.url || url, text };
          });
        });
        if (!timeout) return p;
        return Promise.race([
          p,
          new Promise(function(resolve) {
            setTimeout(function() {
              resolve(null);
            }, timeout);
          })
        ]);
      }
      var DEMO_HOSTS = ["test-videos.co.uk", "bigbuckbunny", "sample-videos", "placehold", "w3schools"];
      function isDemoUrl(url) {
        var u = String(url || "").toLowerCase();
        for (var i = 0; i < DEMO_HOSTS.length; i++) {
          if (u.indexOf(DEMO_HOSTS[i]) >= 0) return true;
        }
        return false;
      }
      var AD_HOSTS = ["youtube.com", "youtu.be", "googletagmanager", "google-analytics", "doubleclick", "facebook.com", "twitter.com", "disqus", "adsco", "popads", "onclickalgo", "propellerads"];
      function isAdUrl(url) {
        var h = hostOf(url);
        if (!h) return true;
        for (var i = 0; i < AD_HOSTS.length; i++) {
          if (h.indexOf(AD_HOSTS[i]) >= 0) return true;
        }
        return false;
      }
      function cleanUrl(u) {
        if (!u) return "";
        return String(u).replace(/\\\//g, "/").replace(/\\u002F/gi, "/").replace(/\\u0026/gi, "&").replace(/&amp;/g, "&").replace(/\\/g, "").trim();
      }
      function findMedia(html, base) {
        if (!html) return "";
        var text = String(html);
        var found = findMediaRaw(text, base);
        if (found && isDemoUrl(found)) return "";
        return found;
      }
      function findMediaRaw(text, base) {
        var srcArr = text.match(/sources\s*:\s*\[\s*\{[^}]*?(?:file|src)\s*:\s*["']([^"']+)["']/i);
        if (srcArr) return abs(cleanUrl(srcArr[1]), base);
        var streamUrls = text.match(/stream_urls?\s*[:=]\s*\[?\s*["']([^"']+)["']/i);
        if (streamUrls) return abs(cleanUrl(streamUrls[1]), base);
        var fileM = text.match(/\bfile\s*[:=]\s*["']([^"']+\.(?:m3u8|mp4)[^"']*)["']/i);
        if (fileM) return abs(cleanUrl(fileM[1]), base);
        var hls = text.match(/["']hls[234]["']\s*:\s*["']([^"']+)["']/i);
        if (hls) return abs(cleanUrl(hls[1]), base);
        var master = text.match(/https?:\\?\/\\?\/[^"'\s<>]+?master\.m3u8[^"'\s<>]*/i);
        if (master) return cleanUrl(master[0]);
        var m3u8 = text.match(/https?:\/\/[^"'\s<>\\]+\.m3u8[^"'\s<>\\]*/i);
        if (m3u8) return cleanUrl(m3u8[0]);
        var mp4 = text.match(/https?:\/\/[^"'\s<>\\]+\.mp4[^"'\s<>\\]*/i);
        if (mp4) return cleanUrl(mp4[0]);
        var og = text.match(/property=["']og:video(?::url)?["'][^>]*content=["']([^"']+)["']/i);
        if (og) return abs(cleanUrl(og[1]), base);
        return "";
      }
      function firstIframe(html, base) {
        var re = /<iframe[^>]+src=["']([^"']+)["']/gi;
        var m;
        while ((m = re.exec(html)) !== null) {
          var url = abs(cleanUrl(m[1]), base);
          if (!url || isAdUrl(url)) continue;
          if (/^about:|^javascript:/i.test(url)) continue;
          return url;
        }
        return "";
      }
      function extractEmbeds(html, base) {
        var found = [];
        var seen = {};
        var push = function(u) {
          u = abs(cleanUrl(u), base);
          if (!u || !/^https?:/i.test(u) || isAdUrl(u) || seen[u]) return;
          seen[u] = 1;
          found.push(u);
        };
        var re = /<iframe[^>]+(?:src|data-src)=["']([^"']+)["']/gi;
        var m;
        while ((m = re.exec(html)) !== null) push(m[1]);
        re = /data-url=["']([^"']+)["']/gi;
        while ((m = re.exec(html)) !== null) push(m[1]);
        re = /data-src=["']([A-Za-z0-9+/=]{24,})["']/gi;
        while ((m = re.exec(html)) !== null) {
          var dec = b64d(m[1]);
          if (dec && /^https?:/i.test(dec)) push(dec);
        }
        re = /go_to_player\w*\(\s*['"]([^'"]+)['"]/gi;
        while ((m = re.exec(html)) !== null) push(m[1]);
        return found;
      }
      function resolveVoe(url, ctx) {
        return new Promise(function(resolve) {
          var finishFallback = function(html, target) {
            var m = html.match(/(?:mp4|hls)['"]\s*:\s*['"]([^'"]+)['"]/i);
            if (m) {
              var u = cleanUrl(m[1]);
              if (u.charAt(0) === "a" && u.length > 40) u = b64d(u) || u;
              if (u && !isDemoUrl(u)) {
                return resolve({ url: abs(u, target), quality: inferQuality(u), headers: { Referer: target } });
              }
            }
            var media = findMedia(html, target);
            if (media) return resolve({ url: media, quality: inferQuality(media), headers: { Referer: target } });
            resolve(null);
          };
          var decodeArray = function(encoded, loaderJs) {
            var luts = loaderJs.match(/(\[(?:'[^']{1,10}'[\s,]*){4,12}\])/i) || loaderJs.match(/(\[(?:"[^"]{1,10}"[,\s]*){4,12}\])/i);
            if (!luts) return null;
            try {
              var rawLuts = luts[1].replace(/^\[|\]$/g, "").split("','").map(function(s) {
                return s.replace(/^'+|'+$/g, "").replace(/^"+|"+$/g, "");
              });
              var txt = "";
              for (var i = 0; i < encoded.length; i++) {
                var x = encoded.charCodeAt(i);
                if (x > 64 && x < 91) x = (x - 52) % 26 + 65;
                else if (x > 96 && x < 123) x = (x - 84) % 26 + 97;
                txt += String.fromCharCode(x);
              }
              for (var j = 0; j < rawLuts.length; j++) {
                txt = txt.replace(new RegExp(escapeRe(rawLuts[j]), "g"), "_");
              }
              txt = txt.split("_").join("");
              var d1 = b64d(txt);
              if (!d1) return null;
              var step = "";
              for (var k = 0; k < d1.length; k++) step += String.fromCharCode((d1.charCodeAt(k) - 3 + 256) % 256);
              var finalStr = b64d(step.split("").reverse().join(""));
              if (!finalStr) return null;
              return JSON.parse(finalStr);
            } catch (e) {
              return null;
            }
          };
          var attempt = function(target, hops) {
            httpGet(target, { Referer: target }, 15e3).then(function(r) {
              if (!r || !r.ok || !r.text) return resolve(null);
              var html = r.text;
              var redirect = html.match(/window\.location\.href\s*=\s*['"]([^'"]+)['"]/i);
              if (redirect && hops < 3) return attempt(abs(redirect[1], target), hops + 1);
              var encodedList = [];
              var jsonRe = /type=["']application\/json["'][^>]*>\s*\[\s*["']([^"']+)["']\s*\]/gi;
              var jm;
              while ((jm = jsonRe.exec(html)) !== null) encodedList.push(jm[1]);
              var loaderUrls = [];
              var scriptRe = /<script[^>]*src=["']([^"']+)["']/gi;
              var sm;
              while ((sm = scriptRe.exec(html)) !== null) {
                var src = sm[1];
                if (/sdkloader|ima3|googletag|googleapis|ads/i.test(src)) continue;
                if (/loader\.[a-z0-9]+\.js/i.test(src)) loaderUrls.push(abs(src, target));
              }
              if (encodedList.length === 0 || loaderUrls.length === 0) return finishFallback(html, target);
              var index = 0;
              var tryNext = function() {
                if (index >= encodedList.length) return finishFallback(html, target);
                var encoded = encodedList[index++];
                var loaderUrl = loaderUrls[0];
                httpGet(loaderUrl, { Referer: target }, 12e3).then(function(lr) {
                  var decoded = lr && lr.text ? decodeArray(encoded, lr.text) : null;
                  if (decoded && (decoded.source || decoded.direct_access_url)) {
                    var srcUrl = decoded.source || decoded.direct_access_url;
                    if (!isDemoUrl(srcUrl)) {
                      return resolve({ url: srcUrl, quality: inferQuality(srcUrl), headers: { Referer: target, "User-Agent": UA } });
                    }
                  }
                  tryNext();
                }).catch(function() {
                  tryNext();
                });
              };
              tryNext();
            }).catch(function() {
              resolve(null);
            });
          };
          attempt(url, 0);
        });
      }
      function resolveAndromedans(url, ctx) {
        return httpGet(url, { Referer: refOf(url, ctx) }, 15e3).then(function(r) {
          if (!r || !r.ok || !r.text) return null;
          var html = r.text.replace(/\\u002F/gi, "/").replace(/\\\//g, "/");
          var m = html.match(/https?:\/\/stream\.[^"'\s<>]+?master\.m3u8[^"'\s<>]*/i);
          if (!m) m = html.match(/https?:\/\/[^"'\s<>]+?master\.m3u8[^"'\s<>]*/i);
          if (!m) return null;
          var streamUrl = cleanUrl(m[0]);
          return qualityOf(streamUrl, { Referer: "https://iframe.andromedans.live/" }).then(function(q) {
            return { url: streamUrl, quality: q, headers: { Referer: "https://iframe.andromedans.live/", "User-Agent": UA } };
          });
        }).catch(function() {
          return null;
        });
      }
      function resolveGoodstream(url, ctx) {
        return httpGet(url, { Referer: "https://goodstream.one/", Origin: "https://goodstream.one" }, 15e3).then(function(r) {
          if (!r || !r.ok || !r.text) return null;
          var html = r.text;
          var m = html.match(/file\s*:\s*["']([^"']+)["']/i);
          var media = m ? abs(cleanUrl(m[1]), url) : findMedia(html, url);
          if (!media) return null;
          return { url: media, quality: inferQuality(media), headers: { Referer: refOf(url, ctx), Origin: "https://goodstream.one", "User-Agent": UA } };
        }).catch(function() {
          return null;
        });
      }
      function resolveVimeos(url, ctx) {
        return httpGet(url, { Referer: "https://vimeos.net/" }, 15e3).then(function(r) {
          if (!r || !r.ok || !r.text) return null;
          var html = r.text;
          var unpacked = unpackAll(html);
          var media = findMedia(unpacked, url) || findMedia(html, url);
          if (!media) return null;
          return { url: media, quality: inferQuality(media), headers: { Referer: "https://vimeos.net/", "User-Agent": UA } };
        }).catch(function() {
          return null;
        });
      }
      function resolveStreamwish(url, ctx) {
        return httpGet(url, { Referer: refOf(url, ctx) }, 15e3).then(function(r) {
          if (!r || !r.ok || !r.text) return null;
          var html = r.text;
          var m = html.match(/file\s*:\s*["']([^"']+)["']/i);
          if (m) {
            var u = abs(cleanUrl(m[1]), url);
            return { url: u, quality: inferQuality(u), headers: { Referer: refOf(url, ctx), "User-Agent": UA } };
          }
          var media = findMedia(unpackAll(html) || html, url);
          if (!media) return null;
          return { url: media, quality: inferQuality(media), headers: { Referer: refOf(url, ctx), "User-Agent": UA } };
        }).catch(function() {
          return null;
        });
      }
      function resolveVidhide(url, ctx) {
        return httpGet(url, { Referer: refOf(url, ctx) }, 15e3).then(function(r) {
          if (!r || !r.ok || !r.text) return null;
          var unpacked = unpackAll(r.text);
          var media = findMedia(unpacked, url) || findMedia(r.text, url);
          if (!media) return null;
          var origin = (url.match(/^(https?:\/\/[^\/]+)/) || [])[1] || "";
          return { url: media, quality: inferQuality(media), headers: { Referer: origin + "/", Origin: origin, "User-Agent": UA } };
        }).catch(function() {
          return null;
        });
      }
      function resolveFilemoon(url, ctx) {
        return httpGet(url, { Referer: refOf(url, ctx) }, 15e3).then(function(r) {
          if (!r || !r.ok || !r.text) return null;
          var html = r.text;
          var unpacked = unpackAll(html);
          var media = findMedia(unpacked, url) || findMedia(html, url);
          if (!media) return null;
          return { url: media, quality: inferQuality(media), headers: { Referer: refOf(url, ctx), "User-Agent": UA } };
        }).catch(function() {
          return null;
        });
      }
      function resolveDood(url, ctx) {
        return httpGet(url, { Referer: refOf(url, ctx) }, 15e3).then(function(r) {
          if (!r || !r.ok || !r.text) return null;
          var html = r.text;
          var pass = html.match(/\/pass_md5\/[^"'\s]+/);
          if (!pass) {
            var media = findMedia(html, url);
            if (media) return { url: media, quality: inferQuality(media), headers: { Referer: refOf(url, ctx) } };
            return null;
          }
          var origin = (url.match(/^(https?:\/\/[^\/]+)/) || [])[1] || "";
          var passUrl = abs(pass[0], url);
          return httpGet(passUrl, { Referer: refOf(url, ctx) }, 12e3).then(function(pr) {
            if (!pr || !pr.text) return null;
            var token = pr.text.trim();
            var chars = "abcdefghijklmnopqrstuvwxyzABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789";
            var rnd = "";
            for (var i = 0; i < 10; i++) rnd += chars.charAt(Math.floor(Math.random() * chars.length));
            var videoUrl = token + rnd + "?token=" + (pass[0].split("/").pop() || "") + "&expiry=" + Date.now();
            return { url: videoUrl, quality: inferQuality(videoUrl), headers: { Referer: origin + "/", "User-Agent": UA } };
          });
        }).catch(function() {
          return null;
        });
      }
      function resolveStreamtape(url, ctx) {
        return httpGet(url, { Referer: refOf(url, ctx) }, 15e3).then(function(r) {
          if (!r || !r.ok || !r.text) return null;
          var html = r.text;
          var robot = html.match(/id=["']robotlink["'][^>]*>([^<]+)</i);
          if (robot) {
            var link = robot[1].trim();
            var token = html.match(/id=["']robotlink["'][\s\S]{0,400}?\+\s*'([^']+)'/i);
            if (token) link += token[1];
            var full = link.indexOf("//") === 0 ? "https:" + link : link;
            if (full.indexOf("http") === 0) {
              return { url: full, quality: inferQuality(full), headers: { Referer: refOf(url, ctx), "User-Agent": UA } };
            }
          }
          var media = findMedia(html, url);
          if (!media) return null;
          return { url: media, quality: inferQuality(media), headers: { Referer: refOf(url, ctx) } };
        }).catch(function() {
          return null;
        });
      }
      function resolveMixdrop(url, ctx) {
        return httpGet(url, { Referer: refOf(url, ctx) }, 15e3).then(function(r) {
          if (!r || !r.ok || !r.text) return null;
          var html = r.text;
          var m = html.match(/(?:MDCore\.)?wurl\s*[:=]\s*["']([^"']+)["']/i);
          var media = m ? abs(cleanUrl(m[1]), url) : findMedia(html, url);
          if (!media) return null;
          if (media.indexOf("//") === 0) media = "https:" + media;
          return { url: media, quality: inferQuality(media), headers: { Referer: refOf(url, ctx), "User-Agent": UA } };
        }).catch(function() {
          return null;
        });
      }
      function resolveOkru(url, ctx) {
        return httpGet(url, { Referer: refOf(url, ctx) }, 8e3).then(function(r) {
          if (!r || !r.ok || !r.text) return null;
          var html = r.text;
          var meta = html.match(/data-module=["']OKVideo["'][^>]*data-options=["']([^"']+)["']/i) || html.match(/flashvars\s*=\s*["']([^"']+)["']/i);
          var options = null;
          if (meta) {
            try {
              options = JSON.parse(meta[1].replace(/&quot;/g, '"').replace(/\\&/g, "&").replace(/\\"/g, '"'));
            } catch (e) {
              var jsonM = meta[1].replace(/&quot;/g, '"').match(/\{[\s\S]*\}/);
              if (jsonM) {
                try {
                  options = JSON.parse(jsonM[0]);
                } catch (e2) {
                }
              }
            }
          }
          if (options && options.flashvars && options.flashvars.metadata) {
            try {
              var metaData = JSON.parse(options.flashvars.metadata.replace(/\\&/g, "&").replace(/\\"/g, '"'));
              var videos = metaData.videos || [];
              var best = null;
              for (var i = 0; i < videos.length; i++) {
                if (!best || (videos[i].name || "") > (best.name || "")) best = videos[i];
              }
              if (best && best.url) {
                var vurl = best.url.replace(/\\&/g, "&").replace(/\\/g, "");
                return { url: vurl, quality: inferQuality(vurl), headers: { Referer: "https://ok.ru/", "User-Agent": UA } };
              }
            } catch (e) {
            }
          }
          var direct = html.match(/["'](https?:[^"']+?\.m3u8[^"']*)["']/i);
          if (direct) {
            var du = cleanUrl(direct[1]).replace(/\\&/g, "&");
            return { url: du, quality: inferQuality(du), headers: { Referer: "https://ok.ru/" } };
          }
          return null;
        }).catch(function() {
          return null;
        });
      }
      function resolvePacked(url, ctx) {
        return httpGet(url, { Referer: refOf(url, ctx) }, 15e3).then(function(r) {
          if (!r || !r.ok || !r.text) return null;
          var html = r.text;
          var unpacked = unpackAll(html);
          var media = findMedia(unpacked, url) || findMedia(html, url);
          if (!media) return null;
          return { url: media, quality: inferQuality(media), headers: { Referer: refOf(url, ctx), "User-Agent": UA } };
        }).catch(function() {
          return null;
        });
      }
      function resolveYourupload(url, ctx) {
        return httpGet(url, { Referer: refOf(url, ctx) }, 15e3).then(function(r) {
          if (!r || !r.ok || !r.text) return null;
          var html = r.text;
          var m = html.match(/<meta[^>]+property=["']og:video(?::url)?["'][^>]+content=["']([^"']+)["']/i) || html.match(/file\s*:\s*["']([^"']+)["']/i) || html.match(/["'](https?:\/\/[^"']+\.mp4[^"']*)["']/i);
          if (!m) return null;
          var u = abs(cleanUrl(m[1]), url);
          return { url: u, quality: inferQuality(u), headers: { Referer: refOf(url, ctx), "User-Agent": UA } };
        }).catch(function() {
          return null;
        });
      }
      function resolveVidguard(url, ctx) {
        var idMatch = String(url).match(/\/(?:e|embed|v)\/([A-Za-z0-9_-]+)/);
        var id = idMatch ? idMatch[1] : "";
        var host = (url.match(/^(https?:\/\/[^\/]+)/) || [])[1] || "";
        return httpGet(url, { Referer: "https://tioanime.com/" }, 8e3).then(function(r) {
          if (!r || !r.ok || !r.text) return null;
          var html = r.text;
          var direct = html.match(/["'](https?:\/\/[^"']+\.m3u8[^"']*)["']/i);
          if (direct) {
            var du = cleanUrl(direct[1]);
            return { url: du, quality: inferQuality(du), headers: { Referer: refOf(url, ctx) } };
          }
          if (!id) return null;
          var api = host + "/api/v1/video?id=" + encodeURIComponent(id) + "&w=1920&h=1080";
          return httpGet(api, { Referer: refOf(url, ctx), Accept: "application/json" }, 12e3).then(function(ar) {
            if (!ar || !ar.text) return null;
            try {
              var data = JSON.parse(ar.text);
              var streamUrl = data.stream || data.url || data.data && data.data.stream;
              if (!streamUrl) return null;
              return { url: streamUrl, quality: inferQuality(streamUrl), headers: { Referer: refOf(url, ctx) } };
            } catch (e) {
              return null;
            }
          });
        }).catch(function() {
          return null;
        });
      }
      function resolveFastream(url, ctx) {
        return httpGet(url, { Referer: refOf(url, ctx) }, 15e3).then(function(r) {
          if (!r || !r.ok || !r.text) return null;
          var html = r.text;
          var media = findMedia(unpackAll(html) || html, url);
          if (!media) {
            var m = html.match(/src\s*:\s*["']([^"']+)["']/i);
            if (m) media = abs(cleanUrl(m[1]), url);
          }
          if (!media) return null;
          return { url: media, quality: inferQuality(media), headers: { Referer: refOf(url, ctx), "User-Agent": UA } };
        }).catch(function() {
          return null;
        });
      }
      var RESOLVERS = [
        { hosts: ["andromedans.live", "ufoload.com", "iframe.andromedans"], fn: resolveAndromedans, name: "UFOLoad" },
        { hosts: ["voe.sx", "voe.to", "loritrainingstate.com", "cloudwindow-route", "voe."], fn: resolveVoe, name: "VOE" },
        { hosts: ["goodstream.one", "goodstream"], fn: resolveGoodstream, name: "GoodStream" },
        { hosts: ["vimeos.net", "vimeos.zip"], fn: resolveVimeos, name: "Vimeos" },
        { hosts: ["hlswish.com", "streamwish.com", "streamwish.to", "strwish.com", "vibuxer.com", "premilkyway.com", "embedwish.com", "wishembed.online", "filelions.com", "hglink.to", "swdyu.com", "awish.pro", "sfastwish.com", "playerwish.com"], fn: resolveStreamwish, name: "StreamWish" },
        { hosts: ["vidhide.com", "vidhide.pro", "vidhidepre.com", "finoofy.com", "minochinos.com", "dintezuvio.com", "dramiyos.com", "callistanise.com", "smoothpre.com"], fn: resolveVidhide, name: "VidHide" },
        { hosts: ["filemoon.sx", "filemoon.to", "filemoon.com", "filemoon.link", "moonembed.pro", "bysedikamoum.com"], fn: resolveFilemoon, name: "Filemoon" },
        { hosts: ["dood.to", "dood.ws", "dood.yt", "dood.la", "dooood.com", "doodstream.com", "ds2play.com", "dsvplay.com", "d000d.com"], fn: resolveDood, name: "DoodStream" },
        { hosts: ["streamtape.com", "streamtape.to", "streamtape.net", "streamtape.xyz", "stape.fun", "shodh"], fn: resolveStreamtape, name: "StreamTape" },
        { hosts: ["mixdrop.co", "mixdrop.to", "mixdrop.bz", "mixdroop.bz", "mixdrop.si", "mixdrop.ch", "m1xdrop.net", "mixdrop.ag"], fn: resolveMixdrop, name: "MixDrop" },
        { hosts: ["ok.ru", "odnoklassniki.ru"], fn: resolveOkru, name: "OkRu" },
        { hosts: ["uqload.com", "uqload.to", "uqload.co", "uqload.sbs", "uqload.cx"], fn: resolvePacked, name: "Uqload" },
        { hosts: ["lulustream.com", "luluvdo.com", "lulu.sh", "luluvid.com"], fn: resolvePacked, name: "LuluStream" },
        { hosts: ["vidmoly.to", "vidmoly.me", "vidmoly.net", "vidmoly.biz"], fn: resolvePacked, name: "Vidmoly" },
        { hosts: ["vgfplay.com", "v6embed.com", "vidguard.to", "vidguard.xyz", "vembed.net", "vid-guard.com"], fn: resolveVidguard, name: "VidGuard" },
        { hosts: ["yourupload.com", "yourupload.to"], fn: resolveYourupload, name: "YourUpload" },
        { hosts: ["fastream.to", "fastream.sx", "fastream.cc"], fn: resolveFastream, name: "Fastream" },
        { hosts: ["videoapp.zip", "videoapi.la"], fn: null, name: "VideoApp" },
        { hosts: ["hqq.tv", "netu.tv", "netu.ac", "waaw.tv"], fn: null, name: "Netu", skip: true },
        { hosts: ["mega.nz", "mega.co.nz"], fn: null, name: "Mega", skip: true },
        { hosts: ["my.mail.ru", "mail.ru"], fn: null, name: "MailRu", skip: true },
        { hosts: ["embedsb.com", "streamsb.net", "sbplay"], fn: null, name: "StreamSB", skip: true },
        { hosts: ["v.tioanime.com"], fn: null, name: "Amus", skip: true }
      ];
      function matchResolver(url) {
        var h = hostOf(url);
        if (!h) return null;
        for (var i = 0; i < RESOLVERS.length; i++) {
          var entry = RESOLVERS[i];
          for (var j = 0; j < entry.hosts.length; j++) {
            if (h === entry.hosts[j] || h.indexOf(entry.hosts[j]) >= 0) return entry;
          }
        }
        return null;
      }
      function serverName(url) {
        var entry = matchResolver(url);
        if (entry) return entry.name;
        var h = hostOf(url);
        if (!h) return "Online";
        var parts = h.split(".");
        var base = parts.length > 1 ? parts[parts.length - 2] : parts[0];
        return base.charAt(0).toUpperCase() + base.slice(1);
      }
      function resolveGeneric(url, depth, ctx) {
        depth = depth || 0;
        return httpGet(url, { Referer: refOf(url, ctx) }, 15e3).then(function(r) {
          if (!r || !r.ok || !r.text) return null;
          var html = r.text;
          if (depth < 2) {
            var iframe = firstIframe(html, url);
            if (iframe && hostOf(iframe) !== hostOf(url)) {
              var inner = matchResolver(iframe);
              var childCtx = { referer: url };
              if (inner && inner.fn) {
                return inner.fn(iframe, childCtx).then(function(res) {
                  return res || resolveGeneric(iframe, depth + 1, childCtx);
                });
              }
              return resolveGeneric(iframe, depth + 1, childCtx).then(function(res) {
                return res;
              });
            }
          }
          var unpacked = unpackAll(html);
          var media = findMedia(unpacked, url) || findMedia(html, url);
          if (media) {
            return qualityOf(media, { Referer: refOf(url, ctx) }).then(function(q) {
              return { url: media, quality: q, headers: { Referer: refOf(url, ctx), "User-Agent": UA } };
            });
          }
          var b64 = html.match(/["']([A-Za-z0-9+/=]{60,})["']/);
          if (b64) {
            var dec = b64d(b64[1]);
            if (dec && /\.(m3u8|mp4)/i.test(dec)) {
              var found = findMedia(dec, url);
              if (found) return { url: found, quality: inferQuality(found), headers: { Referer: refOf(url, ctx) } };
            }
          }
          return null;
        }).catch(function() {
          return null;
        });
      }
      function resolveAny(url, depth, ctx) {
        if (!url || !/^https?:/i.test(url)) return Promise.resolve(null);
        var entry = matchResolver(url);
        if (entry && entry.skip) return Promise.resolve(null);
        if (entry && entry.fn) {
          return entry.fn(url, ctx).then(function(res) {
            if (res && res.url) return res;
            return resolveGeneric(url, depth || 0, ctx);
          }).catch(function() {
            return resolveGeneric(url, depth || 0, ctx);
          });
        }
        return resolveGeneric(url, depth || 0, ctx);
      }
      function dedupe(list) {
        var seen = {};
        var out = [];
        (list || []).forEach(function(item) {
          if (!item || !item.url) return;
          var key = String(item.url).split("?")[0];
          if (seen[key]) return;
          seen[key] = 1;
          out.push(item);
        });
        return out;
      }
      function hostMap() {
        var map = {};
        for (var i = 0; i < RESOLVERS.length; i++) {
          var entry = RESOLVERS[i];
          if (!entry.fn) continue;
          for (var j = 0; j < entry.hosts.length; j++) map[entry.hosts[j]] = entry.fn;
        }
        return map;
      }
      function labelMap() {
        var map = {};
        for (var i = 0; i < RESOLVERS.length; i++) {
          var entry = RESOLVERS[i];
          for (var j = 0; j < entry.hosts.length; j++) map[entry.hosts[j]] = entry.name;
        }
        return map;
      }
      module.exports = {
        resolve: resolveAny,
        hostMap,
        dedupe,
        labelMap,
        resolveAny,
        serverName,
        qualityOf,
        inferQuality,
        findMedia,
        extractEmbeds,
        firstIframe,
        unpackAll,
        hostOf,
        abs,
        resolvers: RESOLVERS
      };
    }
  });
  return require_pack();
})();

var NX = __NXPACK;
