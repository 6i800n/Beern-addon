# Nuvio LATAM Repack — Self-Hosted

Self-hosting setup for the **Nuvio Latam Repack** plugin (74 providers in one plugin, v0.2.2).
This fork adds a small **zero-dependency Node server** so you can serve the plugin manifest and
its provider scripts from your own Render instance instead of `raw.githubusercontent.com`.

The plugin itself works the same way as before: Nuvio downloads `manifest.json`, then fetches
each scraper's script from `providers/<id>.js` on your server. Nuvio executes those scripts on
the device; the server only distributes files.

---

## Deploy to Render

### Option A — Blueprint (recommended, one click)

1. Push this folder to your own GitHub repository (or use the Render "Import from repo" flow).
2. In Render, choose **New → Blueprint** and pick the repository. Render reads
   [`render.yaml`](render.yaml) and provisions a free web service automatically.
3. When the deploy finishes (health check: `/healthz`), your manifest URL is:

   ```
   https://<your-service>.onrender.com/manifest.json
   ```

4. In Nuvio: **Settings → Content & Discovery → Plugins** → add that URL.

### Option B — Manual web service

| Setting | Value |
|---|---|
| Runtime | Node |
| Build command | `npm install --omit=dev` |
| Start command | `npm start` |
| Health check path | `/healthz` |

No environment variables are required — the server derives its public URL from
Render's `X-Forwarded-Proto` / `X-Forwarded-Host` headers.

### Option C — Docker (Render Docker runtime, Fly.io, any VPS)

```bash
docker build -t nuvio-latam-repack .
docker run -p 3000:3000 nuvio-latam-repack
```

---

## Environment variables

All optional. Changes apply after redeploy/restart.

| Variable | What it does | Example |
|---|---|---|
| `PORT` | Listen port. Render injects this automatically; defaults to `3000` locally. | `10000` |
| `BASE_URL` | Public base URL used on the landing page (override auto-detection). | `https://myapp.onrender.com` |
| `PLUGIN_NAME` | Rename the plugin in the manifest Nuvio sees. | `My Latam Repack` |
| `DISABLED_PROVIDERS` | Comma-separated scraper ids to force-disable, without editing `manifest.json`. | `animeyt,uhdmovies` |
| `ENABLED_PROVIDERS` | If set, **only** these scraper ids stay enabled (a minimal install). | `cuevana,pelisplus,videasy` |
| `LOG_REQUESTS` | Set to `0` to silence per-request logs. | `0` |

`DISABLED_PROVIDERS` wins over `ENABLED_PROVIDERS` if a provider appears in both.

---

## Endpoints

| Path | Purpose |
|---|---|
| `/` | Landing page: install URL, copy button, searchable provider table |
| `/manifest.json` | Effective manifest (env overrides applied) — the URL you add to Nuvio |
| `/manifest` | Alias of `/manifest.json` |
| `/manifest.orig.json` | The original manifest as committed (for diffing/debugging) |
| `/providers/<id>.js` | Provider script, served only if listed in the manifest (whitelist) |
| `/providers.json` | JSON inventory: which providers are enabled and their URLs |
| `/healthz` | Health check for Render (`{"status":"ok",...}`) |

Details worth knowing:

- **No npm dependencies.** The server uses only Node built-ins, so deploys are fast and there is
  nothing to audit for supply-chain risk.
- **Caching:** providers are served with `ETag` + 1-day `Cache-Control`; the manifest with 60 s,
  so config changes propagate quickly. Conditional `304` requests are handled.
- **Compression:** responses are gzipped on the fly (the 5.5 MB of provider scripts compress to
  roughly 1 MB over the wire) and the gzip buffers are cached in memory.
- **Safety:** `/providers/...` serves **only** files that appear in the manifest — no path
  traversal, no arbitrary file reads.
- **Graceful shutdown:** `SIGTERM` (Render's redeploy signal) drains in-flight requests.

---

## Run locally

```bash
npm start                    # http://localhost:3000
# or with overrides:
DISABLED_PROVIDERS=animeyt PORT=8080 node server.js
```

---

## Provider notes (audit of the repack, December 2025)

See [`PROVIDER-AUDIT.md`](PROVIDER-AUDIT.md) for the full report. Summary of changes made here:

- **4khdhub** — the hardcoded fallback domain `4khdhub.click` no longer exists (NXDOMAIN).
  Updated to the current `4khdhub.lol` (also confirmed via the provider's own domain-resolver
  `domains.json`). The provider still self-heals hourly from that resolver.
- **AnimeYT** — its only domain `animeyt.es` no longer exists (NXDOMAIN) and the script has no
  fallbacks, so it was **disabled** in the manifest (`enabled: false`) to stop wasted requests.
  Re-enable in the manifest or via `ENABLED_PROVIDERS` if you point it at a working domain.
- **Videasy** — `www.vidking.net` (used only as `Referer`/`Origin` header values) is gone, but its
  API host `api.speedracelight.com` is up and responds, so the provider still works as-is.
- Everything else passed `node --check`, and every domain referenced by the 74 providers
  resolves in DNS. Several sites (HDFull, JKAnime, SeriesMetro, Sololatino, Embed69, UHDMovies,
  ...) block requests from **datacenter IPs** with Cloudflare 403 — that is expected when testing
  from a server and does not mean the provider is broken; Nuvio clients usually reach them fine.

---

## Credits and attributions

This repository is only a repack of existing Nuvio plugins and providers, for personal use and
testing. The original authors did all provider development; credit and thanks go to:

| Project | Author / Repository |
|---|---|
| Nuvio Latam+ Plugin | [ticolibre/NuvioLatam](https://github.com/ticolibre/NuvioLatam) |
| Addon Latam Plugin | [Droydr13/pluggin-latino](https://github.com/Droydr13/pluggin-latino) |
| Nuvio Pero Latino | [Digitalito/Nuvio-lat-plugin](https://github.com/Digitalito/Nuvio-lat-plugin) |
| Latinuvio V2 | [latinokodi/latinuvio-V2](https://github.com/latinokodi/latinuvio-V2) |
| Nuvio Plugin ES | [rualesjer-netizen/Nuvio-plugin-es](https://github.com/rualesjer-netizen/Nuvio-plugin-es) |
| Nuvio Providers Latino | [Nahiro18/Nuvio](https://github.com/Nahiro18/Nuvio) |

### Aviso (original)

Este es un proyecto personal, experimental y no oficial. No está afiliado a Nuvio ni a los
desarrolladores de los plugins originales. No se garantiza el funcionamiento, mantenimiento o
disponibilidad de los proveedores incluidos. El código conserva los derechos de autor de sus
respectivos creadores y está sujeto a las licencias y condiciones de cada proyecto original.

### Derechos de autor y solicitudes de retirada (DMCA, original)

Este repositorio contiene código y documentación del plugin. Sus responsables no alojan,
almacenan, transmiten ni distribuyen los contenidos audiovisuales que puedan aparecer en los
resultados. Los scripts se ejecutan en el dispositivo del usuario y consultan sitios de terceros.
La publicación, el alojamiento y la disponibilidad del material dependen de los operadores de los
sitios que lo ofrecen. Si eres titular de derechos o actúas en su nombre, dirige las solicitudes
de retirada del material al sitio que lo aloja, con las URLs concretas que deseas reportar.
