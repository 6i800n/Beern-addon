// providers/latinoyt.js — LatinoYT (latinoyt.pro), sucesor de animeyt.es
//
// NOTA (repack, dic 2025): latinoyt.pro sirve una verificación Cloudflare en todo
// el sitio, así que esta versión no pudo validarse en vivo contra la web real.
// Por eso es "defensiva": prueba varios esquemas de búsqueda / detalle / episodio
// y cosecha enlaces de forma genérica. Si el sitio cambia, el provider devuelve
// [] en lugar de romperse. Patrones de episodio probados:
//   /ver/{slug}-{n}, /ver/{slug}/{n}, /{slug}-capitulo-{n},
//   /{...}/{slug}-temporada-{t}-capitulo-{n} y enlaces de texto "E{n} / Capítulo {n}".
//
// Se apoya en el patrón común del repack: títulos TMDB (es-ES/es-MX/en-US/orig),
// búsqueda en el sitio con puntuación de coincidencias y resolución de embeds.

const TMDB_KEY = "439c478a771f35c05022f9feabcca01c";
const BASE_URL = "https://latinoyt.pro";
const UA = "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/124.0.0.0 Safari/537.36";
const HEADERS = {
    "User-Agent": UA,
    "Accept": "text/html,application/xhtml+xml,application/xml;q=0.9,*/*;q=0.8",
    "Accept-Language": "es-ES,es;q=0.9,en;q=0.8",
    "Referer": BASE_URL + "/"
};

// Hosts de descarga que Nuvio no puede reproducir — no perder tiempo con ellos.
const SKIP_HOSTS = [
    "streamwish.to", "awish.pro", "sfastwish.com", "wishfast.top", "strwish.com",
    "hanerix.com", "embedsb.com", "streamsb.net", "sbplay.org", "hqq.tv",
    "my.mail.ru", "terabox.com", "1fichier.com", "mixdrop.ps", "mixdrop.ag",
    "filelions.top", "luluvdo.com", "lulustream.com", "zippyshare.com",
    "mega.nz", "mega.co",
];

const NAV_JUNK = /\/(contacto|dmca|privacidad|terminos|legal|login|registro|generos|g%C3%A9neros|genero|peticion|faq|admin)\b|facebook\.com|twitter\.com|instagram\.com|telegram\.me|t\.me|discord\./i;

function cleanTitle(title) {
    if (!title) return "";
    return title.toLowerCase()
        .normalize("NFD").replace(/[\u0300-\u036f]/g, "")
        .replace(/[^a-z0-9\s]/g, "").replace(/\s+/g, " ").trim();
}

async function fetchText(url, headers = HEADERS) {
    try {
        const resp = await fetch(url, { headers });
        if (resp.status === 404 || resp.status === 403) return "DEAD";
        const text = await resp.text();
        const lower = text.toLowerCase();
        if (
            lower.includes("file was deleted") ||
            lower.includes("no longer exists") ||
            lower.includes("file not found") ||
            text.length < 100
        ) return "DEAD";
        // Página de verificación anti-bot: para nosotros equivale a "no accesible".
        if (lower.includes("just a moment") || lower.includes("one moment, please") ||
            lower.includes("cf-browser-verification") || lower.includes("performing security verification")) {
            return "DEAD";
        }
        return text;
    } catch (e) {
        return null;
    }
}

async function getTmdbTitles(tmdbId, type, season) {
    let titleEsES = null, titleEsMX = null, titleOriginal = null, titleEn = null;

    try {
        const r = await fetch(
            `https://api.themoviedb.org/3/${type}/${tmdbId}?api_key=${TMDB_KEY}&language=es-ES`
        ).then(r => r.json());
        titleEsES = type === "movie" ? r.title : r.name;
        titleOriginal = type === "movie" ? r.original_title : r.original_name;
    } catch (e) {}

    try {
        const r = await fetch(
            `https://api.themoviedb.org/3/${type}/${tmdbId}?api_key=${TMDB_KEY}&language=es-MX`
        ).then(r => r.json());
        titleEsMX = type === "movie" ? r.title : r.name;
    } catch (e) {}

    try {
        const r = await fetch(
            `https://api.themoviedb.org/3/${type}/${tmdbId}?api_key=${TMDB_KEY}&language=en-US`
        ).then(r => r.json());
        titleEn = type === "movie" ? r.title : r.name;
    } catch (e) {}

    if (type === "tv" && season > 1) {
        try {
            const r = await fetch(
                `https://api.themoviedb.org/3/tv/${tmdbId}/season/${season}?api_key=${TMDB_KEY}&language=es-MX`
            ).then(r => r.json());
            if (r.name && r.name !== `Temporada ${season}` && r.name !== `Season ${season}`) {
                titleEsMX = r.name;
            }
        } catch (e) {}
    }

    return { titleEsES, titleEsMX, titleOriginal, titleEn };
}

function generateQueries(info) {
    const queries = [];
    const add = (q) => {
        if (!q) return;
        const clean = q.replace(/[,;.:!?]/g, "").replace(/\s+/g, " ").trim();
        if (!queries.includes(clean)) queries.push(clean);
    };
    add(info.titleOriginal);
    add(info.titleEn);
    add(info.titleEsMX);
    if (info.titleEsES !== info.titleEsMX) add(info.titleEsES);
    return queries;
}

// Cosecha genérica de enlaces internos con su texto.
function harvestAnchors(html) {
    const out = [];
    const re = /<a\s[^>]*href="([^"]+)"[^>]*>([\s\S]*?)<\/a>/gi;
    let m;
    while ((m = re.exec(html)) !== null) {
        const href = m[1].trim();
        const text = m[2].replace(/<[^>]+>/g, " ").replace(/\s+/g, " ").trim();
        if (!href || href.startsWith("#") || href.startsWith("javascript:")) continue;
        out.push({ href, text });
    }
    return out;
}

function absolute(href) {
    if (!href) return null;
    if (href.startsWith("http")) return href;
    if (href.startsWith("/")) return BASE_URL + href;
    return BASE_URL + "/" + href;
}

// Busca en el sitio con los dos esquemas habituales (WordPress ?s= y /search?q=)
// y devuelve candidatos {href, title} que parezcan fichas de anime/película.
async function searchOnSite(query) {
    const candidates = [];
    const seen = new Set();
    const endpoints = [
        BASE_URL + "/?s=" + encodeURIComponent(query),
        BASE_URL + "/search?q=" + encodeURIComponent(query),
    ];

    for (const url of endpoints) {
        const html = await fetchText(url);
        if (!html || html === "DEAD") continue;
        for (const a of harvestAnchors(html)) {
            if (NAV_JUNK.test(a.href)) continue;
            // Un enlace de ficha suele vivir bajo alguna ruta de contenido y
            // tiene texto visible. Descartamos enlaces raíz y de paginación.
            if (a.href === BASE_URL + "/" || a.href === BASE_URL) continue;
            if (!a.text || a.text.length < 2 || /^[\d\s]+$/.test(a.text)) continue;
            const abs = absolute(a.href);
            if (!abs || seen.has(abs)) continue;
            // ¿Parece ficha de contenido? El último segmento del path tiene slug.
            const seg = abs.replace(/\?.*$/, "").split("/").filter(Boolean).pop() || "";
            if (seg.length < 3 || seg.startsWith("page")) continue;
            seen.add(abs);
            candidates.push({ href: abs, title: a.text, slug: seg });
        }
        if (candidates.length) break;
    }
    return candidates;
}

function scoreCandidate(cand, titles, mediaType) {
    let score = 0;
    const haySlug = cleanTitle(cand.slug.replace(/[-_]/g, " "));
    const hayText = cleanTitle(cand.title);
    const hay = hayText.length >= haySlug.length ? hayText : haySlug;

    for (const t of titles) {
        const ct = cleanTitle(t);
        if (!ct) continue;
        if (hay === ct) score = Math.max(score, 100);
        else if (hay.includes(ct) || ct.includes(hay)) score = Math.max(score, 50);
    }

    const hay2 = haySlug + " " + hayText;
    const isPelicula = /pelicula|movie/.test(hay2);
    if (mediaType === "movie" && isPelicula) score += 10;
    if (mediaType === "tv" && isPelicula) score = Math.max(score - 15, 0);
    return score;
}

async function findAnime(tmdbId, mediaType, season) {
    const info = await getTmdbTitles(tmdbId, mediaType, season);
    const titles = [info.titleOriginal, info.titleEn, info.titleEsMX, info.titleEsES].filter(Boolean);
    if (!titles.length) return null;

    const queries = generateQueries(info);
    let best = null, bestScore = -1;

    for (const q of queries) {
        console.warn(`[LatinoYT] Buscando: "${q}"`);
        const results = await searchOnSite(q);
        for (const res of results) {
            const score = scoreCandidate(res, titles, mediaType);
            console.warn(`  → "${res.title}" (${res.href}) Score: ${score}`);
            if (score > bestScore && score >= 40) {
                bestScore = score;
                best = res;
            }
        }
        if (bestScore >= 100) break;
    }
    return best;
}

// Extrae (temporada, episodio) de un enlace de episodio, con los esquemas comunes.
function parseEpisodeRef(href, text) {
    const hay = (href + " " + text).toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g, "");
    let season = null, ep = null;

    let m = hay.match(/temporada-(\d+)[-\s]*(?:capitulo|episodio|e)[- ]*(\d+)/);
    if (!m) m = hay.match(/t(\d+)[-\s]*(?:capitulo|episodio|e)[- ]*(\d+)/);
    if (!m) m = hay.match(/season-(\d+)[-\s]*(?:episode|e)[- ]*(\d+)/);
    if (m) { season = parseInt(m[1], 10); ep = parseInt(m[2], 10); }

    if (ep == null) {
        m = hay.match(/(?:capitulo|episodio)[- ]*(\d+)/);
        if (m) ep = parseInt(m[1], 10);
    }
    if (ep == null) {
        m = hay.match(/\/ver\/[^/]*?-(\d+)(?:\/|$)/) || hay.match(/e(\d+)(?:\/|$)/);
        if (m) ep = parseInt(m[1], 10);
    }
    if (ep == null) {
        m = text.match(/\bE\s*(\d+)\b/i) || text.match(/\b(\d+)\s*$/);
        if (m) ep = parseInt(m[1], 10);
    }
    if (ep == null) return null;
    return { season, ep };
}

// En la ficha del anime, busca el enlace del episodio pedido. Si no hay ficha de
// episodios, construye URLs candidatas con los esquemas típicos.
async function findEpisodeUrl(anime, mediaType, seasonNum, epNum) {
    const html = await fetchText(anime.href);
    const epLinks = [];
    if (html && html !== "DEAD") {
        for (const a of harvestAnchors(html)) {
            if (NAV_JUNK.test(a.href)) continue;
            const ref = parseEpisodeRef(a.href, a.text);
            if (ref) epLinks.push({ href: absolute(a.href), ...ref });
        }
    }

    const matching = epLinks.filter(l => l.ep === epNum);
    if (matching.length) {
        // Preferir temporada explícita coincidente; si ninguna la menciona,
        // quedarse con la primera (numeración plana del sitio).
        const withSeason = matching.filter(l => l.season != null);
        const pick = seasonNum > 1 && withSeason.length
            ? (withSeason.find(l => l.season === seasonNum) || withSeason[0])
            : (matching.find(l => l.season == null || l.season === seasonNum) || matching[0]);
        return pick.href;
    }

    // Fallback: esquemas de URL construidos a partir del slug.
    const slug = anime.slug;
    const tries = [
        `${BASE_URL}/ver/${slug}-${epNum}`,
        `${BASE_URL}/ver/${slug}/${epNum}`,
        `${BASE_URL}/ver/${slug}-temporada-${seasonNum}-capitulo-${epNum}`,
        `${BASE_URL}/${slug}-capitulo-${epNum}`,
    ];
    if (anime.href.includes("/tv/")) {
        tries.push(anime.href.replace(/\/$/, "") + `-capitulo-${epNum}`);
    }
    for (const url of tries) {
        const h = await fetchText(url);
        if (h && h !== "DEAD") return url;
    }
    return null;
}

function unpackJs(html) {
    const packed = html.match(/eval\(function\(p,a,c,k,e,d\)[\s\S]+?\.split\('\|'\)\)\)/);
    if (!packed) return html;
    const m = packed[0].match(/\('([\s\S]+?)',(\d+),(\d+),'([\s\S]+?)'\.split\('\|'\)\)/);
    if (!m) return html;
    let [, p, a, , k] = m;
    a = parseInt(a);
    k = k.split("|");
    const alpha = "0123456789abcdefghijklmnopqrstuvwxyzABCDEFGHIJKLMNOPQRSTUVWXYZ";
    const enc = (i, b) => i < b ? alpha[i] : enc(Math.floor(i / b), b) + alpha[i % b];
    for (let i = k.length - 1; i >= 0; i--) {
        if (k[i]) p = p.replace(new RegExp("\\b" + enc(i, a) + "\\b", "g"), k[i]);
    }
    return p;
}

async function resolveStreamtape(embedUrl) {
    const html = await fetchText(embedUrl, { ...HEADERS, "Referer": BASE_URL + "/" });
    if (!html || html === "DEAD") return null;
    const linkMatch = html.match(
        /getElementById\(['"]robotlink['"]\)\.innerHTML\s*=\s*(['"][^'"]+['"])\s*\+\s*\((['"][^'"]+['"])\)(?:\.substring\((\d+)\))?/
    );
    if (!linkMatch) return null;
    const prefix = linkMatch[1].replace(/['"]/g, "");
    let main = linkMatch[2].replace(/['"]/g, "");
    if (linkMatch[3]) main = main.substring(parseInt(linkMatch[3]));
    const path = prefix + main;
    const finalUrl = path.startsWith("//") ? "https:" + path
        : "https://streamtape.com" + (path.startsWith("/") ? "" : "/") + path;
    return { url: finalUrl, quality: "720p", headers: { "Referer": embedUrl, "User-Agent": UA } };
}

async function resolveGeneric(embedUrl) {
    const html = await fetchText(embedUrl, { ...HEADERS, "Referer": BASE_URL + "/" });
    if (!html || html === "DEAD") return null;
    const text = unpackJs(html);
    const m3u8 = text.match(/(https?:\/\/[^\s"'<>\\]+\.m3u8[^\s"'<>\\]*)/i);
    const mp4 = text.match(/(https?:\/\/[^\s"'<>\\]+\.mp4[^\s"'<>\\]*)/i);
    const url = m3u8 ? m3u8[1] : (mp4 ? mp4[1] : null);
    if (!url) return null;
    const quality = m3u8 ? "HLS" : "MP4";
    return { url, quality, headers: { "Referer": embedUrl, "User-Agent": UA } };
}

async function resolveEmbed(serverName, embedUrl) {
    if (!embedUrl) return null;
    try {
        const embedHost = new URL(embedUrl).hostname;
        if (SKIP_HOSTS.some(h => embedHost.includes(h))) {
            console.warn(`[LatinoYT] Saltando host: ${embedHost}`);
            return null;
        }
    } catch (_) {}

    const name = (serverName || "").toLowerCase();
    const url = embedUrl.toLowerCase();

    if (name.includes("streamtape") || url.includes("streamtape.com")) {
        return await resolveStreamtape(embedUrl);
    }
    return await resolveGeneric(embedUrl);
}

// Extrae videos directos e iframes de la página del episodio/película.
async function extractStreamsFromPage(pageUrl) {
    const html = await fetchText(pageUrl);
    if (!html || html === "DEAD") return [];

    const streams = [];

    // 1. Video directo embebido en la página (player HLS/MP4 propio).
    const direct = html.match(/file\s*:\s*["']([^"']+\.(?:m3u8|mp4)[^"']*)["']/i)
        || html.match(/<source[^>]+src="([^"]+\.(?:m3u8|mp4)[^"]*)"/i);
    if (direct) {
        streams.push({
            server: "LatinoYT (directo)",
            url: direct[1].replace(/\\\//g, "/"),
            quality: direct[1].includes(".m3u8") ? "HLS" : "MP4",
            headers: { "Referer": pageUrl, "User-Agent": UA },
        });
    }

    // 2. Iframes de servidores externos.
    const iframeRe = /<iframe[^>]*src="([^"]+)"/gi;
    let m;
    while ((m = iframeRe.exec(html)) !== null) {
        const src = m[1].replace(/\\\//g, "/").trim();
        if (!src.startsWith("http")) continue;
        streams.push({ server: serverLabelFromUrl(src), url: src, embed: true });
    }

    // 3. Enlaces "servidor" típicos dentro de la página (tabs de servers).
    for (const a of harvestAnchors(html)) {
        if (!/^https?:\/\//.test(a.href)) continue;
        if (a.href.includes(BASE_URL)) continue;
        const host = (() => { try { return new URL(a.href).hostname; } catch (_) { return ""; } })();
        if (!host) continue;
        if (SKIP_HOSTS.some(h => host.includes(h))) continue;
        if (/player|embed|stream|video|reproductor|serv/i.test(a.href + " " + a.text)) {
            streams.push({ server: serverLabelFromUrl(a.href) || a.text || host, url: a.href, embed: true });
        }
    }

    return streams;
}

function serverLabelFromUrl(url) {
    try {
        const h = new URL(url).hostname.replace(/^www\./, "");
        const base = h.split(".")[0];
        return base.charAt(0).toUpperCase() + base.slice(1);
    } catch (_) {
        return "Servidor";
    }
}

async function getStreams(tmdbId, mediaType, season, episode, meta) {
    const seasonNum = parseInt(season) || 1;
    const epNum = parseInt(episode) || 1;

    console.warn(`[LatinoYT] TMDB: ${tmdbId} | ${mediaType} T${seasonNum}E${epNum}`);

    const anime = await findAnime(tmdbId, mediaType, seasonNum);
    if (!anime) {
        console.warn("[LatinoYT] Sin coincidencias en el sitio");
        return [];
    }
    console.warn(`[LatinoYT] Coincidencia: "${anime.title}" → ${anime.href}`);

    let pageUrl = anime.href;
    if (mediaType === "tv") {
        pageUrl = await findEpisodeUrl(anime, mediaType, seasonNum, epNum);
        if (!pageUrl) {
            console.warn("[LatinoYT] Episodio no encontrado");
            return [];
        }
    }

    const found = await extractStreamsFromPage(pageUrl);
    if (!found.length) {
        // Algunos sitios ponen la ficha y el reproductor en páginas distintas:
        // probar variantes "-capitulo-N" sobre la ficha para películas.
        if (mediaType === "movie") {
            const alt = await findEpisodeUrl(anime, mediaType, 1, 1);
            if (alt && alt !== pageUrl) {
                found.push(...(await extractStreamsFromPage(alt)));
            }
        }
    }
    if (!found.length) return [];

    const streams = [];
    for (const s of found) {
        if (s.embed) {
            const resolved = await resolveEmbed(s.server, s.url);
            if (!resolved || !resolved.url) continue;
            streams.push({
                name: "LatinoYT",
                title: `${s.server} · ${resolved.quality}`,
                url: resolved.url,
                quality: resolved.quality,
                headers: resolved.headers,
            });
        } else {
            streams.push({
                name: "LatinoYT",
                title: `${s.server} · ${s.quality}`,
                url: s.url,
                quality: s.quality,
                headers: s.headers,
            });
        }
    }

    console.warn(`[LatinoYT] ${streams.length} streams`);
    return streams;
}

module.exports = { name: "LatinoYT", getStreams };
