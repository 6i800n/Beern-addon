var __getOwnPropNames = Object.getOwnPropertyNames;
var __commonJS = (cb, mod) => function __require() {
  try {
    return mod || (0, cb[__getOwnPropNames(cb)[0]])((mod = { exports: {} }).exports, mod), mod.exports;
  } catch (e) {
    throw mod = 0, e;
  }
};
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

// src/pack/pack.js
var require_pack = __commonJS({
  "src/pack/pack.js"(exports2, module2) {
    var UA2 = "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/124.0.0.0 Safari/537.36";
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
      return httpGet2(url, headers, 12e3).then(function(r) {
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
    function httpGet2(url, headers, timeout) {
      var opts = {
        headers: Object.assign({ "User-Agent": UA2, "Accept": "text/html,application/xhtml+xml,application/xml;q=0.9,*/*;q=0.8" }, headers || {}),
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
          httpGet2(target, { Referer: target }, 15e3).then(function(r) {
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
              httpGet2(loaderUrl, { Referer: target }, 12e3).then(function(lr) {
                var decoded = lr && lr.text ? decodeArray(encoded, lr.text) : null;
                if (decoded && (decoded.source || decoded.direct_access_url)) {
                  var srcUrl = decoded.source || decoded.direct_access_url;
                  if (!isDemoUrl(srcUrl)) {
                    return resolve({ url: srcUrl, quality: inferQuality(srcUrl), headers: { Referer: target, "User-Agent": UA2 } });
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
      return httpGet2(url, { Referer: refOf(url, ctx) }, 15e3).then(function(r) {
        if (!r || !r.ok || !r.text) return null;
        var html = r.text.replace(/\\u002F/gi, "/").replace(/\\\//g, "/");
        var m = html.match(/https?:\/\/stream\.[^"'\s<>]+?master\.m3u8[^"'\s<>]*/i);
        if (!m) m = html.match(/https?:\/\/[^"'\s<>]+?master\.m3u8[^"'\s<>]*/i);
        if (!m) return null;
        var streamUrl = cleanUrl(m[0]);
        return qualityOf(streamUrl, { Referer: "https://iframe.andromedans.live/" }).then(function(q) {
          return { url: streamUrl, quality: q, headers: { Referer: "https://iframe.andromedans.live/", "User-Agent": UA2 } };
        });
      }).catch(function() {
        return null;
      });
    }
    function resolveGoodstream(url, ctx) {
      return httpGet2(url, { Referer: "https://goodstream.one/", Origin: "https://goodstream.one" }, 15e3).then(function(r) {
        if (!r || !r.ok || !r.text) return null;
        var html = r.text;
        var m = html.match(/file\s*:\s*["']([^"']+)["']/i);
        var media = m ? abs(cleanUrl(m[1]), url) : findMedia(html, url);
        if (!media) return null;
        return { url: media, quality: inferQuality(media), headers: { Referer: refOf(url, ctx), Origin: "https://goodstream.one", "User-Agent": UA2 } };
      }).catch(function() {
        return null;
      });
    }
    function resolveVimeos(url, ctx) {
      return httpGet2(url, { Referer: "https://vimeos.net/" }, 15e3).then(function(r) {
        if (!r || !r.ok || !r.text) return null;
        var html = r.text;
        var unpacked = unpackAll(html);
        var media = findMedia(unpacked, url) || findMedia(html, url);
        if (!media) return null;
        return { url: media, quality: inferQuality(media), headers: { Referer: "https://vimeos.net/", "User-Agent": UA2 } };
      }).catch(function() {
        return null;
      });
    }
    function resolveStreamwish(url, ctx) {
      return httpGet2(url, { Referer: refOf(url, ctx) }, 15e3).then(function(r) {
        if (!r || !r.ok || !r.text) return null;
        var html = r.text;
        var m = html.match(/file\s*:\s*["']([^"']+)["']/i);
        if (m) {
          var u = abs(cleanUrl(m[1]), url);
          return { url: u, quality: inferQuality(u), headers: { Referer: refOf(url, ctx), "User-Agent": UA2 } };
        }
        var media = findMedia(unpackAll(html) || html, url);
        if (!media) return null;
        return { url: media, quality: inferQuality(media), headers: { Referer: refOf(url, ctx), "User-Agent": UA2 } };
      }).catch(function() {
        return null;
      });
    }
    function resolveVidhide(url, ctx) {
      return httpGet2(url, { Referer: refOf(url, ctx) }, 15e3).then(function(r) {
        if (!r || !r.ok || !r.text) return null;
        var unpacked = unpackAll(r.text);
        var media = findMedia(unpacked, url) || findMedia(r.text, url);
        if (!media) return null;
        var origin = (url.match(/^(https?:\/\/[^\/]+)/) || [])[1] || "";
        return { url: media, quality: inferQuality(media), headers: { Referer: origin + "/", Origin: origin, "User-Agent": UA2 } };
      }).catch(function() {
        return null;
      });
    }
    function resolveFilemoon(url, ctx) {
      return httpGet2(url, { Referer: refOf(url, ctx) }, 15e3).then(function(r) {
        if (!r || !r.ok || !r.text) return null;
        var html = r.text;
        var unpacked = unpackAll(html);
        var media = findMedia(unpacked, url) || findMedia(html, url);
        if (!media) return null;
        return { url: media, quality: inferQuality(media), headers: { Referer: refOf(url, ctx), "User-Agent": UA2 } };
      }).catch(function() {
        return null;
      });
    }
    function resolveDood(url, ctx) {
      return httpGet2(url, { Referer: refOf(url, ctx) }, 15e3).then(function(r) {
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
        return httpGet2(passUrl, { Referer: refOf(url, ctx) }, 12e3).then(function(pr) {
          if (!pr || !pr.text) return null;
          var token = pr.text.trim();
          var chars = "abcdefghijklmnopqrstuvwxyzABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789";
          var rnd = "";
          for (var i = 0; i < 10; i++) rnd += chars.charAt(Math.floor(Math.random() * chars.length));
          var videoUrl = token + rnd + "?token=" + (pass[0].split("/").pop() || "") + "&expiry=" + Date.now();
          return { url: videoUrl, quality: inferQuality(videoUrl), headers: { Referer: origin + "/", "User-Agent": UA2 } };
        });
      }).catch(function() {
        return null;
      });
    }
    function resolveStreamtape(url, ctx) {
      return httpGet2(url, { Referer: refOf(url, ctx) }, 15e3).then(function(r) {
        if (!r || !r.ok || !r.text) return null;
        var html = r.text;
        var robot = html.match(/id=["']robotlink["'][^>]*>([^<]+)</i);
        if (robot) {
          var link = robot[1].trim();
          var token = html.match(/id=["']robotlink["'][\s\S]{0,400}?\+\s*'([^']+)'/i);
          if (token) link += token[1];
          var full = link.indexOf("//") === 0 ? "https:" + link : link;
          if (full.indexOf("http") === 0) {
            return { url: full, quality: inferQuality(full), headers: { Referer: refOf(url, ctx), "User-Agent": UA2 } };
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
      return httpGet2(url, { Referer: refOf(url, ctx) }, 15e3).then(function(r) {
        if (!r || !r.ok || !r.text) return null;
        var html = r.text;
        var m = html.match(/(?:MDCore\.)?wurl\s*[:=]\s*["']([^"']+)["']/i);
        var media = m ? abs(cleanUrl(m[1]), url) : findMedia(html, url);
        if (!media) return null;
        if (media.indexOf("//") === 0) media = "https:" + media;
        return { url: media, quality: inferQuality(media), headers: { Referer: refOf(url, ctx), "User-Agent": UA2 } };
      }).catch(function() {
        return null;
      });
    }
    function resolveOkru(url, ctx) {
      return httpGet2(url, { Referer: refOf(url, ctx) }, 8e3).then(function(r) {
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
              return { url: vurl, quality: inferQuality(vurl), headers: { Referer: "https://ok.ru/", "User-Agent": UA2 } };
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
      return httpGet2(url, { Referer: refOf(url, ctx) }, 15e3).then(function(r) {
        if (!r || !r.ok || !r.text) return null;
        var html = r.text;
        var unpacked = unpackAll(html);
        var media = findMedia(unpacked, url) || findMedia(html, url);
        if (!media) return null;
        return { url: media, quality: inferQuality(media), headers: { Referer: refOf(url, ctx), "User-Agent": UA2 } };
      }).catch(function() {
        return null;
      });
    }
    function resolveYourupload(url, ctx) {
      return httpGet2(url, { Referer: refOf(url, ctx) }, 15e3).then(function(r) {
        if (!r || !r.ok || !r.text) return null;
        var html = r.text;
        var m = html.match(/<meta[^>]+property=["']og:video(?::url)?["'][^>]+content=["']([^"']+)["']/i) || html.match(/file\s*:\s*["']([^"']+)["']/i) || html.match(/["'](https?:\/\/[^"']+\.mp4[^"']*)["']/i);
        if (!m) return null;
        var u = abs(cleanUrl(m[1]), url);
        return { url: u, quality: inferQuality(u), headers: { Referer: refOf(url, ctx), "User-Agent": UA2 } };
      }).catch(function() {
        return null;
      });
    }
    function resolveVidguard(url, ctx) {
      var idMatch = String(url).match(/\/(?:e|embed|v)\/([A-Za-z0-9_-]+)/);
      var id = idMatch ? idMatch[1] : "";
      var host = (url.match(/^(https?:\/\/[^\/]+)/) || [])[1] || "";
      return httpGet2(url, { Referer: "https://tioanime.com/" }, 8e3).then(function(r) {
        if (!r || !r.ok || !r.text) return null;
        var html = r.text;
        var direct = html.match(/["'](https?:\/\/[^"']+\.m3u8[^"']*)["']/i);
        if (direct) {
          var du = cleanUrl(direct[1]);
          return { url: du, quality: inferQuality(du), headers: { Referer: refOf(url, ctx) } };
        }
        if (!id) return null;
        var api = host + "/api/v1/video?id=" + encodeURIComponent(id) + "&w=1920&h=1080";
        return httpGet2(api, { Referer: refOf(url, ctx), Accept: "application/json" }, 12e3).then(function(ar) {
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
      return httpGet2(url, { Referer: refOf(url, ctx) }, 15e3).then(function(r) {
        if (!r || !r.ok || !r.text) return null;
        var html = r.text;
        var media = findMedia(unpackAll(html) || html, url);
        if (!media) {
          var m = html.match(/src\s*:\s*["']([^"']+)["']/i);
          if (m) media = abs(cleanUrl(m[1]), url);
        }
        if (!media) return null;
        return { url: media, quality: inferQuality(media), headers: { Referer: refOf(url, ctx), "User-Agent": UA2 } };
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
      return httpGet2(url, { Referer: refOf(url, ctx) }, 15e3).then(function(r) {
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
            return { url: media, quality: q, headers: { Referer: refOf(url, ctx), "User-Agent": UA2 } };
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
    module2.exports = {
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

// src/providers/gnulahd.js
var NX = require_pack();
var BASE = "https://gnulahd.cam";
var UA = "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/124.0.0.0 Safari/537.36";
var TMDB_API_KEY = "439c478a771f35c05022f9feabcca01c";
var MAX_CONCURRENCY = 6;
var LANG_MAP = {
  latino: "Latino",
  lat: "Latino",
  espanol: "Espa\xF1ol",
  espanola: "Espa\xF1ol",
  castellano: "Espa\xF1ol",
  esp: "Espa\xF1ol",
  sub: "Subtitulado",
  subtitle: "Subtitulado",
  subtitulado: "Subtitulado",
  ingles: "Ingl\xE9s",
  original: "Original"
};
function log(msg) {
  console.log(`[GnulaHD] ${msg}`);
}
function normalize(str) {
  return String(str || "").toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g, "").replace(/[^a-z0-9\s]/g, " ").replace(/\s+/g, " ").trim();
}
function similarity(a, b) {
  const na = normalize(a);
  const nb = normalize(b);
  if (!na || !nb) return 0;
  if (na === nb) return 100;
  if (na.indexOf(nb) === 0 || nb.indexOf(na) === 0) return 84;
  if (na.indexOf(nb) >= 0 || nb.indexOf(na) >= 0) return 72;
  const ta = na.split(" ").filter(Boolean);
  const tb = nb.split(" ").filter(Boolean);
  const setB = new Set(tb);
  let common = 0;
  for (const t of ta) if (setB.has(t)) common++;
  return Math.round(common / Math.max(ta.length, tb.length, 1) * 62);
}
function getTmdbInfo(tmdbId, mediaType) {
  return __async(this, null, function* () {
    const langs = ["es-MX", "es-ES", "en-US"];
    const results = yield Promise.all(
      langs.map(
        (lang) => fetch(`https://api.themoviedb.org/3/${mediaType}/${tmdbId}?api_key=${TMDB_API_KEY}&language=${lang}`, {
          headers: { "User-Agent": UA }
        }).then((r) => r.json()).catch(() => null)
      )
    );
    const base = results.find((d) => d && d.id) || null;
    if (!base) return null;
    const titles = [];
    const push = (t) => {
      if (!t) return;
      const clean = String(t).trim();
      if (!clean) return;
      if (/[\u3040-\u309F\u30A0-\u30FF\u4E00-\u9FFF]/.test(clean)) return;
      if (!titles.some((x) => normalize(x) === normalize(clean))) titles.push(clean);
    };
    for (const d of results) {
      if (!d) continue;
      push(mediaType === "movie" ? d.title : d.name);
      push(mediaType === "movie" ? d.original_title : d.original_name);
    }
    return {
      titles,
      year: (base.release_date || base.first_air_date || "").substring(0, 4)
    };
  });
}
function httpGet(url, headers) {
  return fetch(url, {
    headers: Object.assign({ "User-Agent": UA, "Accept": "text/html,application/xhtml+xml,*/*;q=0.8", "Accept-Language": "es-MX,es;q=0.9" }, headers || {}),
    redirect: "follow"
  }).then((r) => r.ok ? r.text() : "");
}
function search(query) {
  return __async(this, null, function* () {
    try {
      const body = [
        "do=search",
        "subaction=search",
        `story=${encodeURIComponent(query)}`,
        "search_start=0",
        "full_search=0",
        "result_from=1"
      ].join("&");
      const res = yield fetch(`${BASE}/index.php?do=search`, {
        method: "POST",
        headers: {
          "User-Agent": UA,
          "Content-Type": "application/x-www-form-urlencoded",
          "Accept-Language": "es-MX,es;q=0.9",
          Referer: `${BASE}/`,
          Origin: BASE
        },
        body
      });
      if (!res.ok) return [];
      return parseSearch(yield res.text());
    } catch (e) {
      return [];
    }
  });
}
function parseSearch(html) {
  const items = [];
  const blocks = html.split(/<article[\s>]/i).slice(1);
  for (const block of blocks) {
    const hrefMatch = block.match(/<a[^>]+href="(\/[0-9]+-[^"]+)"/i);
    const titleMatch = block.match(/<h2[^>]*>([\s\S]*?)<\/h2>/i);
    if (!hrefMatch || !titleMatch) continue;
    const yearMatch = block.match(/<span>\s*(\d{4})\s*<\/span>/);
    items.push({
      href: hrefMatch[1],
      title: titleMatch[1].replace(/<[^>]+>/g, "").trim(),
      year: yearMatch ? yearMatch[1] : ""
    });
  }
  return items;
}
function pickItem(info, mediaType) {
  return __async(this, null, function* () {
    const seen = /* @__PURE__ */ new Set();
    let best = null;
    for (const title of info.titles) {
      const items = yield search(title);
      for (const item of items) {
        if (seen.has(item.href)) continue;
        seen.add(item.href);
        const isEpisode = /-temporada-\d+-episodio/i.test(item.href);
        let score = similarity(title, item.title);
        if (mediaType === "tv" && !isEpisode) score -= 25;
        if (mediaType === "movie" && isEpisode) score -= 25;
        if (info.year && item.year) {
          score += item.year === info.year ? 12 : -8;
        }
        if (!best || score > best.score) best = { score, item };
      }
      if (best && best.score >= 100) break;
    }
    if (!best || best.score < 40) {
      log(`Sin coincidencia fiable (mejor score: ${best ? best.score : 0})`);
      return null;
    }
    log(`Elegido: "${best.item.title}" (${best.item.year}) ${best.item.href}`);
    return best.item;
  });
}
function episodeUrl(href, season, episode) {
  const s = parseInt(season, 10) || 1;
  const e = parseInt(episode, 10) || 1;
  if (/-(\d+)-temporada-(\d+)-episodio/i.test(href)) {
    return href.replace(/-(\d+)-temporada-(\d+)-episodio/i, `-${s}-temporada-${e}-episodio`);
  }
  return href;
}
function cleanServerLabel(label) {
  const clean = String(label || "").replace(/<[^>]+>/g, " ").replace(/[•·|]/g, " ").replace(/\s+/g, " ").trim();
  return clean || "Online";
}
function langName(raw) {
  const key = normalize(raw).replace(/\s+/g, "");
  return LANG_MAP[key] || (raw ? String(raw).trim() : "Latino");
}
function parseMovieEmbeds(html) {
  const out = [];
  const seen = /* @__PURE__ */ new Set();
  const re = /<div[^>]+data-url="([^"]+)"[^>]*>([\s\S]{0,400}?)<\/div>/gi;
  let m;
  while ((m = re.exec(html)) !== null) {
    const url = m[1].trim();
    if (!/^https?:/i.test(url) || seen.has(url)) continue;
    seen.add(url);
    const inner = m[2];
    const spans = inner.match(/<span[^>]*>([^<]+)<span[^>]*>([^<]*)<\/span>/i);
    let lang = "Latino";
    let server = "Online";
    if (spans) {
      lang = langName(spans[1]);
      server = cleanServerLabel(spans[2]);
    }
    out.push({ url, lang, server });
  }
  return out;
}
function parsePlaylistEmbeds(html) {
  const out = [];
  const match = html.match(/var\s+playlist_lang\s*=\s*(\{[\s\S]*?\})\s*;/);
  if (!match) return out;
  let data;
  try {
    data = JSON.parse(match[1]);
  } catch (e) {
    return out;
  }
  const links = data && data.links ? data.links : {};
  for (const key of Object.keys(links)) {
    const id = String(links[key] || "").trim();
    if (!id) continue;
    out.push({
      url: `https://iframe.andromedans.live/e/${id}`,
      lang: langName(key),
      server: "UFOLoad"
    });
  }
  return out;
}
function mapLimit(items, limit, fn) {
  return __async(this, null, function* () {
    const results = new Array(items.length);
    let index = 0;
    const workers = new Array(Math.min(limit, items.length)).fill(0).map(() => __async(null, null, function* () {
      while (index < items.length) {
        const current = index++;
        try {
          results[current] = yield fn(items[current], current);
        } catch (e) {
          results[current] = null;
        }
      }
    }));
    yield Promise.all(workers);
    return results;
  });
}
function getStreams(tmdbId, mediaType, season, episode) {
  return __async(this, null, function* () {
    if (!tmdbId || !mediaType) return [];
    const start = Date.now();
    log(`Buscando TMDB ${tmdbId} (${mediaType})${mediaType === "tv" ? ` S${season}E${episode}` : ""}`);
    try {
      const info = yield getTmdbInfo(tmdbId, mediaType);
      if (!info || info.titles.length === 0) return [];
      const picked = yield pickItem(info, mediaType);
      if (!picked) return [];
      let target = picked.href;
      if (mediaType === "tv") target = episodeUrl(picked.href, season, episode);
      const pageUrl = `${BASE}${target}`;
      log(`P\xE1gina: ${pageUrl}`);
      const html = yield httpGet(pageUrl, { Referer: `${BASE}/` });
      if (!html) {
        log("No se pudo cargar la p\xE1gina");
        return [];
      }
      let embeds = parseMovieEmbeds(html);
      if (embeds.length === 0) embeds = parsePlaylistEmbeds(html);
      if (embeds.length === 0) {
        log("Sin servidores detectados");
        return [];
      }
      log(`${embeds.length} servidores detectados`);
      const resolved = yield mapLimit(embeds, MAX_CONCURRENCY, (embed) => __async(null, null, function* () {
        const result = yield NX.resolve(embed.url);
        if (!result || !result.url) return null;
        const server = embed.server && embed.server !== "Online" ? embed.server : NX.serverName(embed.url);
        const quality = result.quality || NX.inferQuality(result.url) || "Unknown";
        return {
          name: "GnulaHD",
          title: `${quality} \xB7 ${embed.lang} \xB7 ${server}`,
          url: result.url,
          quality,
          headers: result.headers || { Referer: `${BASE}/` }
        };
      }));
      const streams = NX.dedupe(resolved.filter(Boolean));
      const elapsed = ((Date.now() - start) / 1e3).toFixed(2);
      log(`\u2713 ${streams.length} streams en ${elapsed}s`);
      return streams;
    } catch (e) {
      log(`Error: ${e.message}`);
      return [];
    }
  });
}
module.exports = { getStreams };
