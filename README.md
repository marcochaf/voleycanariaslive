# Voley Canarias Live

PWA that shows **live scoreboards** for Federación Canaria de Voleibol matches (data from Clupik/Leverade).

## How it works
- Uses the public **Leverade/Clupik** JSON:API (`https://api.leverade.com`, no authentication, CORS open). No scraping: fcanvb.es has an anti-bot check, and the API already exposes everything needed. The browser does not call it directly: requests go through our Worker (`/api/*`), which shares cached responses between all users (see below).
- Flow: **Category → Competition → Group → Matchday** → **scoreboard**.
  - The default matchday is today's; otherwise the next one; otherwise the last one played. ‹ › or the dropdown to switch.
  - Rounds have no date in the API: their date range is worked out from their matches. Matches without an assigned time come back as `00:00` and are shown as "Horario por definir".
- **Clasificación** tab for the group (points, matches won and lost, sets and points for and against). 
- **Venue** of the match (name and city), linked to Google Maps.
- Scoreboard: refreshes every 5 s while the match is live (pauses with the tab in the background), current set in large digits, set-by-set table, sets won, animation on each point, full screen (TV mode), keeps the screen on (Wake Lock) and lets you share the link.
- The selection is remembered in `localStorage`.

## Endpoints used
| Data | Endpoint |
|---|---|
| Competitions (season in progress) | `/tournaments?filter=manager.id:288589,season.id:<id>&include=category` |
| Groups | `/groups?filter=tournament.id:<id>` |
| Rounds | `/rounds?filter=group.id:<id>` (+ `/matches?filter=round.group.id:<id>` for the dates) |
| Group standings | `/groups/<id>/standings` (in `meta.standingsrows`) |
| Matches of a round | `/matches?filter=round.id:<id>&include=teams,results,periods.results,…` |
| One match | `/matches?filter=id:<id>&include=…` (`/matches/<id>` requires login) |

Points per set are in `periods[].results[].value`; sets won are in the match `results` (without `period`).

## Federations (one domain each)
The app can serve several federations, each on its own domain. `js/federations.js` is the registry (shared by the browser and the Worker): Clupik manager ID, federation name, region, time zone (Canarias is one hour behind mainland Spain), site name and logo text, domain, contact email and accent colours. The domain decides which federation is shown:
- The Worker resolves it per request (`worker/middleware/site.js`; hosts outside the registry such as workers.dev or localhost use the `DEFAULT_FEDERATION` variable) and brands the HTML (`data-fed` elements, title, description, colours), `/manifest.webmanifest`, the coming soon page, SEO metadata, the sitemap and `/stats` (visits are tagged with the federation).
- The browser reads it from `<html data-federation>` (set by the Worker) or, failing that, from the hostname, and uses its manager ID and time zone for every API call.

To add a federation: add an entry to `js/federations.js` (find the manager ID with `https://api.leverade.com/managers?filter=name:<exact name>`), add its domain to the Worker in Cloudflare (*Settings → Domains & Routes*) and deploy. To try one locally: `npx wrangler dev --var DEFAULT_FEDERATION:<id>`. Not per federation yet: icons and the Android app (`.well-known/assetlinks.json` is Canarias' only).

## URLs (SEO)
Each view has a real, indexable URL. Only the trailing numeric ID matters; the text is decorative and is corrected to the canonical form (301 in the Worker, `replaceState` in the app).

| Page | URL |
|---|---|
| Matchday | `/calendario/<competition>/<group>/<roundId>` |
| Standings | `/clasificacion/<competition>/<group>/<groupId>` |
| Match | `/partido/<home>-vs-<away>/<matchId>` |

Old hash links (`#/m/<id>`, `#/?r=<id>`) are redirected by the app. URL helpers live in `js/urls.js`, shared by the app and the Worker.

## Cloudflare Worker
Deployed as a Worker with static assets (`wrangler.jsonc`):
- Any path without a file returns `index.html` (`not_found_handling: single-page-application`).
- The Worker is a small [Hono](https://hono.dev) app split into modules (see *Structure*). It runs first for `/api/*`, `/calendario/*`, `/clasificacion/*`, `/partido/*`, `/sitemap.xml` and `/robots.txt` (for every path while the coming soon mode is on). For the page routes it injects `<title>`, description, canonical, Open Graph and (for matches) `SportsEvent` JSON-LD into the HTML, and builds the sitemap from the competitions in progress (cached 6 h).
- Only the federation's `siteUrl` (`https://voleycanariaslive.stream` for Canarias) is indexable (`SITE_URL` can override it, e.g. locally): on workers.dev and preview URLs, `robots.txt` disallows everything and pages carry `X-Robots-Tag: noindex`.
- **API proxy (`/api/*`)**: forwards whitelisted `GET` requests (`/tournaments`, `/groups`, `/rounds`, `/matches`, `/groups/<id>/standings`) to `api.leverade.com`, identifying itself with a `VoleyCanariasLive/1.0` User-Agent, and caches each response in Cloudflare's cache so Clupik gets at most one request per TTL per Cloudflare data centre, however many users there are. Nothing runs when nobody is watching.

  | Request | TTL |
  |---|---|
  | One match (`/matches?filter=id:…`, live scoreboard) | 4 s |
  | Matches of a round or a day | 15 s |
  | Group standings | 60 s |
  | Matches of a group (round dates, crests) | 5 min |
  | Competitions, groups, rounds | 1 h |

  Responses carry `X-Cache: HIT|MISS`. The cache only works on the custom domain (always `MISS` on workers.dev, previews and `wrangler dev`).
- **Free plan budget**: every `/api` request counts towards the 100,000 Worker requests/day, even when served from cache. A live viewer polls every 5 s (12/min), so the daily budget is roughly 8,300 viewer-minutes of live scoreboard. If the Worker fails (quota exhausted, 429/5xx or network error), `js/api.js` falls back to calling `api.leverade.com` directly for 10 minutes before trying the Worker again.
- **Coming soon mode (`COMING_SOON = "true"`, current setting)**: the site is closed to the public until the Federation gives permission. Everyone sees a "Próximamente" page and `/api/*` answers 403, so nobody else generates requests to Clupik. To get in, visit `/access/<PREVIEW_KEY>` once: it sets a one-year cookie (`vcl_access`, a hash of the key) and the full site works as usual; `/exit` removes it. The key is a Worker secret (`npx wrangler secret put PREVIEW_KEY`), never in the repo. Icons, `/.well-known/` (Android app) and `robots.txt` stay public. While closed, `run_worker_first` is `true` (every file goes through the Worker); to reopen, set `COMING_SOON` to `"false"` and restore the route list noted in `wrangler.jsonc`.
- **Anonymous statistics**: when a matchday, standings table or match is opened, the app sends `POST /api/view` with only the competition, group, round and match IDs (no IP, cookie or user identifier, so no consent banner is needed). The Worker writes it to Workers Analytics Engine (dataset `voley_canarias_live`, binding `STATS`; free plan: 100,000 data points/day). Visits made with the owner's access cookie are flagged as internal and excluded by default.
- **Private stats page (`/stats`)**: only with the access cookie (`/access/<key>`), whether the site is open or closed; otherwise 404. Shows visits by category, competition and group for the last 7/30/90 days. It queries the Analytics Engine SQL API, which needs `CF_ACCOUNT_ID` (in `wrangler.jsonc`) and the secret `CF_API_TOKEN` (a custom API token with *Account Analytics: Read*: `npx wrangler secret put CF_API_TOKEN`). Names are resolved from the API at query time, so only IDs are stored.
- While `ALLOW_INDEXING` is `"false"` (current setting), the main domain is blocked too: `robots.txt` disallows everything and every page carries `X-Robots-Tag: noindex` (Worker pages from the Worker, static ones from the `/*` rule in `_headers`). To let search engines in, set it to `"true"` **and** remove that rule from `_headers`.

## Running locally
```bash
npm install
npm run dev        # wrangler dev; then open http://localhost:8787
```
With the coming soon mode on, add a local key to get in: `npx wrangler dev --var SITE_URL:http://localhost:8787 --var PREVIEW_KEY:test` and open `/access/test`.
Needs the Worker (not a plain static server) so that `/calendario/…` and similar paths resolve. The service worker only works over HTTPS or localhost.

## Deploying
Preview URLs are currently disabled (`"preview_urls": false` in `wrangler.jsonc`) so nothing bypasses the coming soon page; set it to `true` and deploy before using a preview.
```bash
npx wrangler versions upload --preview-alias <branch>   # preview, does not touch production
npx wrangler deploy                                     # production
```

## Structure
```
index.html  manifest.webmanifest  sw.js
css/styles.css
js/api.js   ← API client + data normalization
js/app.js   ← router, views, polling
js/urls.js  ← URL slugs, parsing and page titles (shared with the Worker)
js/federations.js ← federation registry (shared with the Worker)
worker/                      ← Cloudflare Worker (Hono)
  index.js                   ← routing only: wires middlewares and routes
  config.js                  ← constants (API URL, federation ID, User-Agent, cache times)
  middleware/site.js         ← canonical domain and whether pages are indexable
  middleware/access.js       ← owner access: /access/<key>, /exit, requireAccess
  middleware/coming-soon.js  ← coming soon gate
  pages/coming-soon.js       ← the "Próximamente" page
  pages/stats.js             ← the private stats page
  routes/api-proxy.js        ← /api/* proxy to Clupik with shared cache
  routes/seo-pages.js        ← meta tags for /partido, /calendario, /clasificacion
  routes/crawlers.js         ← robots.txt and sitemap.xml
  routes/views.js            ← POST /api/view (anonymous statistics)
  routes/stats.js            ← /stats (queries Analytics Engine)
  lib/leverade.js            ← Worker's own API calls (pagination, JSON:API relations)
  lib/escape.js              ← HTML/XML escaping
  lib/analytics.js           ← Analytics Engine SQL API
  lib/names.js               ← competition, category and group names for the stats
  lib/branding.js            ← federation branding of the HTML and /manifest.webmanifest
package.json                 ← Hono and a pinned Wrangler version
icons/
```
