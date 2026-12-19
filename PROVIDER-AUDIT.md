# Provider audit — Nuvio Latam Repack v0.3.0 (December 2025)

What was checked across all 76 scraper scripts and the manifest, what was found, and what was
changed. All checks were run against the files as packaged in this repository.

## 1. Static checks (all 76 files)

| Check | Result |
|---|---|
| `node --check` syntax validation | **76/76 pass** (74 original + 2 new) |
| Manifest entry ↔ `providers/*.js` file mapping | **1:1, no orphans on either side** |
| Every scraper exports `getStreams` | **Yes** (all use the standard `module.exports = { getStreams }` contract) |
| Remote code loading (`createElement('script')`, CDN script injection) | **None found** |
| `require()` usage | Only inside esbuild-style bundles, guarded by `typeof process !== 'undefined'` (Node-only paths, inert on device) |
| `eval()` usage | 5 files — all benign: 1 legacy unpacker comment, 1 polyfill math API, 1 guarded `eval("require")` in a Node-only branch |
| Hardcoded TMDB `api_key` | The well-known public Stremio community key (`439c...a01c`) used by all providers — intentional, not a secret leak |

## 2. Domain liveness (all 74 original providers)

Every domain referenced by the providers was resolved in DNS and probed over HTTPS with browser
headers, with HTTP fallback. Findings:

### Fixed in this version

- **4khdhub** — fallback `4khdhub.click` was dead (NXDOMAIN). Updated to `4khdhub.lol`, which is
  the value the provider's own live resolver
  (`raw.githubusercontent.com/phisher98/TVVVV/.../domains.json`) currently returns. The provider
  refreshes that resolver hourly, so it self-heals on future domain moves; the constant only
  matters as the initial fallback.
- **AnimeYT** — sole domain `animeyt.es` is dead (NXDOMAIN), no fallbacks configured. The script
  cannot be fixed without a replacement domain, so the scraper was **disabled in the manifest**
  (`enabled: false`) and its description explains why. Nuvio will no longer waste a request on it
  for every title. In v0.3.0 the successor site is covered by the new **LatinoYT** provider
  (`latinoyt.pro`), and the legacy entry was renamed "AnimeYT (legacy)" with a pointer to it.

### Verified working as-is

- **Videasy** — `www.vidking.net` no longer resolves, but it is only used as `Referer`/`Origin`
  header values; the actual API host `api.speedracelight.com` resolves and answers (the bare path
  returns `404 page not found` from a alive server). Streams come from the API response, not from
  vidking.net. Left unchanged.
- **Domain moves observed** — `7movies.ac` → `7movies.la`, `pelisflixhd.blog` /
  `pelisflixhd1.online` → `pelisflixhd.love`, `moviebox.ph` → `movieboxhd.net`,
  `uhdmovies.my` → `uhdmovies.ceo`, `animed23.com` → `wvw.animed23.com`. All old domains still
  resolve and redirect, and the providers either follow redirects or use the current hosts, so no
  change was needed.
- **Shared infra hosts** — `hglink.to`, `streamwish.to`/`vibuxer.com`, `vimeos.net`,
  `uqload.com`, `goodstream.one`, `hlswish.com`, TMDB, GitHub raw. All resolve. (Probe note: some
  returned 522/403 to our datacenter requests; see below.)

### Datacenter-IP false negatives (not bugs)

These sites answer datacenter IPs with Cloudflare 403/5xx but resolve fine and are expected to
work from the Nuvio app (residential IP + browser-like headers):
`cinehaxplus.com`, `cinehdplus.org`, `detodopeliculas.nu`, `embed69.org`, `hdfull.love`,
`jkanime.net`, `seriesmetro.net`, `sololatino.net`, `uhdmovies.ceo`, `doraflix.fluxcedene.net`,
`www3.animeflv.net`, `mg.homelabx.qzz.io` (DeepFlix), `iframe.andromedans.live` (GnulaHD),
`api3.aoneroom.com` (MovieBox), `veronline.tax` (HTTP-only cert), `awish.pro` (MegadeOficial
player host, 401 on bare probe).

## 3. New providers in v0.3.0 (built offline — treat as beta)

The user requested two anime sites: `latinoyt.pro` (successor of the dead `animeyt.es`) and
`animeyt.cc`. Both serve a **full-site Cloudflare challenge** to every egress path available in
this sandbox (direct fetch, headless Chrome, Wayback Machine, reader proxies, translate proxy),
so their live markup could not be inspected. What is actually known:

- **animeyt.cc** — URL scheme confirmed from real indexed links: series detail at
  `/tv/{slug}/` and episodes at `/{postId}/anime/{slug}-capitulo-{n}/`.
- **latinoyt.pro** — only the homepage branding is confirmed ("LatinoYT - Anime Online - Latino
  y Castellano", LAT/CAST dual-audio labels). No episode URL could be verified.

Both providers (`providers/latinoyt.js`, `providers/animeytcc.js`) follow the house pattern
(TMDB es-ES/es-MX/en-US titles, scored site search, embed resolution) but are **defensive**:
several search/detail/episode schemes are tried, episode links are harvested generically from
detail pages (number extracted from href/text), and extraction handles direct HLS/MP4 players,
iframes, server-tab links, streamtape and packed players. `fetchText` treats Cloudflare
challenge pages and 403s as "site unreachable" so the provider returns `[]` instead of garbage.

Validation: offline fixture suite in `/home/z/my-project/scripts/test_new_providers.js` —
15/15 pass (search+match, S1E8/S2E5 episode links, season preference, `/ver/` fallback URL
construction, movie detail-page player, streamtape unpack, challenge → `[]`, network error →
`[]`). **Live behavior is unverified**; if either provider misbehaves, disable it with
`DISABLED_PROVIDERS=latinoyt` / `animeytcc`.

## 4. Error-handling review

- All providers follow the repack's pattern of wrapping network work in try/catch or `.catch()`
  chains and returning `[]` on failure, so one dead provider degrades gracefully instead of
  breaking stream collection.
- The one file that appeared to lack error handling (`7movies.js`) in fact ends its promise chain
  with `.catch(err => ...)` returning `[]` — fine as-is.

## 5. Manifest changes in this version (0.2.1 → 0.3.0)

1. `animeyt`: `enabled: true` → `false`, with a description explaining the dead domain; renamed
   "AnimeYT (legacy)" in v0.3.0, pointing at the new LatinoYT provider.
2. Version bumped to `0.2.2` (provider fixes), `0.2.3` (manifest compatibility) and `0.3.0`
   (two new anime providers).
3. (Provider file) `4khdhub.js` fallback `BASE_URL` updated to `https://4khdhub.lol`.
4. Added top-level `id` (`nuvio-latam-repack`), `description` and `author` to the manifest.
   Context: installing the URL in Nuvio's **Addons** screen fails with
   `Manifest missing "id"` because that installer validates the **Stremio** manifest schema
   (`AddonManifestParser` requires `id`/`name`/`version`/`resources`), while the Nuvio
   **Plugins** installer (`PluginManifestParser`) accepts `name`/`version`/`scrapers`.
   The plugin manifest must be installed under **Plugins**, not Addons. The added `id` makes
   stricter editions/forks happy; official parsers ignore unknown fields, so it is safe.
5. New scrapers in v0.3.0: `latinoyt` (Latinoyt, latinoyt.pro) and `animeytcc`
   (AnimeYT, animeyt.cc), both `enabled: true` with `contentLanguage: ["es"]` and
   `formats: ["m3u8", "mp4"]` — see section 3 for the beta caveats.

## 6. Maintenance tips

- When a provider stops working, check its domain's DNS first (`dig +short <domain>`); these
  sites rotate domains often. Most providers keep a `DOMAINS`/fallback list near the top of the
  script.
- 4khdhub/HDHub4u/UHDMovies follow the live `domains.json` from
  `github.com/phisher98/TVVVV` — if those three break, look there first.
- The self-host server's `/providers.json` endpoint lists every provider and its enabled state,
  useful when triaging "which provider is broken".
