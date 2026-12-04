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
- **Two languages**, Spanish and English, with the language as the first segment of every URL (see *URLs*). Team and competition names come from the API and are not translated.

## Front end
Vite + React + TypeScript + Tailwind CSS v4, built with [`@cloudflare/vite-plugin`](https://developers.cloudflare.com/workers/vite-plugin/), so the Worker runs inside workerd in development too (coming soon gate, `/access`, `/api` and SEO metadata behave as in production).
- **React Router** in SPA mode (the Worker does the SEO, so no framework mode). One route per language (`/:lang/*`); the page is chosen with `parsePath`, the same function the Worker uses.
- **TanStack Query** for data: caching, refresh intervals (5 s while a match is live, 30 s on today's matchday, up to 1 min before a match starts or while waiting for the result) and pausing while the tab is hidden.
- **Small components**: one per file, grouped by area in `src/components/`. Components in `ui/`, `team/`, `match-card/`, `standings/` and `scoreboard/` only receive props; data fetching and state live in hooks (`src/hooks/`, `src/api/queries.ts`) and the pages (`src/pages/`) wire them together. What is derived from the data (winner, scores to show, default matchday, selection, URLs) lives in pure functions in `src/lib/` and `src/shared/`, covered by tests.
- **Texts** in `src/shared/i18n/{es,en}.ts` (typed: English must have the same keys as Spanish). The Worker uses them too for titles and descriptions.
- **Colours**: Tailwind theme in `src/styles.css`. The federation colours stay as CSS variables (`--accent`, `--accent2`) that the Worker injects per domain.
- **Service worker** (`src/sw.ts`, built by `vite-plugin-pwa` in `injectManifest` mode to `/sw.js`): app files precached for offline use, pages network first (the Worker adds metadata), API never cached, team crests cache first. It replaces the previous hand-written `sw.js` and deletes its caches.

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
The app can serve several federations, each on its own domain. `src/shared/federations.ts` is the registry (shared by the browser and the Worker): Clupik manager ID, federation name, region, time zone (Canarias is one hour behind mainland Spain), site name and logo text, domain, contact email and accent colours. The domain decides which federation is shown:
- The Worker resolves it per request (`worker/middleware/site.js`; hosts outside the registry such as workers.dev or localhost use the `DEFAULT_FEDERATION` variable) and brands the HTML (`data-fed` elements, title, description, colours), `/manifest.webmanifest`, the coming soon page, SEO metadata, the sitemap and `/stats` (visits are tagged with the federation).
- The browser reads it from `<html data-federation>` (set by the Worker) or, failing that, from the hostname, and uses its manager ID and time zone for every API call.

To add a federation: add an entry to `src/shared/federations.ts` (find the manager ID with `https://api.leverade.com/managers?filter=name:<exact name>`), add its domain to the Worker in Cloudflare (*Settings → Domains & Routes*) and deploy. To try one locally: set `DEFAULT_FEDERATION=<id>` in `.dev.vars`. Not per federation yet: icons and the Android app (`.well-known/assetlinks.json` is Canarias' only).

## URLs (SEO)
Each view has a real, indexable URL, prefixed with the language (`es` or `en`). The section segments are the same in every language. Only the trailing numeric ID matters; the text is decorative and is corrected to the canonical form (301 in the Worker, a `replace` navigation in the app).

| Page | URL |
|---|---|
| Home | `/es`, `/en` (`/` redirects to one of them from `Accept-Language`, Spanish by default) |
| Matchday | `/<lang>/calendar/<competition>/<group>/<roundId>` |
| Standings | `/<lang>/standings/<competition>/<group>/<groupId>` |
| Match | `/<lang>/match/<home>-vs-<away>/<matchId>` |

Every page links to its other language with `hreflang` (`x-default` is Spanish), and the sitemap lists both versions. The language switch in the top bar opens the same view in the other language.

Old URLs keep working: `/calendario/…`, `/clasificacion/…` and `/partido/…` redirect (301) to their `/es/…` version, and old hash links (`#/m/<id>`, `#/?r=<id>`) are redirected by the app. URL helpers live in `src/shared/urls.ts`, shared by the app and the Worker.

## Cloudflare Worker
Deployed as a Worker with static assets (`wrangler.jsonc`):
- The static files are Vite's build output (`dist/client`); any path without a file returns `index.html` (`not_found_handling: single-page-application`).
- The Worker is a small [Hono](https://hono.dev) app split into modules (see *Structure*). It runs first for every path while the coming soon mode is on; the list to use once the site opens is in `wrangler.jsonc`. For the page routes it injects `<title>`, description, canonical, Open Graph and (for matches) `SportsEvent` JSON-LD into the HTML, and builds the sitemap from the competitions in progress (cached 6 h).
- Only the federation's `siteUrl` (`https://voleycanariaslive.stream` for Canarias) is indexable (`SITE_URL` can override it, e.g. locally): on workers.dev and preview URLs, `robots.txt` disallows everything and pages carry `X-Robots-Tag: noindex`.
- **API proxy (`/api/*`)**: forwards whitelisted `GET` requests (`/tournaments`, `/groups`, `/rounds`, `/matches`, `/groups/<id>/standings`) to `api.leverade.com`, identifying itself with a `VoleyCanariasLive/1.0` User-Agent, and caches each response in Cloudflare's cache so Clupik gets at most one request per TTL per Cloudflare data centre, however many users there are. Nothing runs when nobody is watching.

  | Request | TTL |
  |---|---|
  | One match (`/matches?filter=id:…`, live scoreboard) | 4 s |
  | Matches of a round or a day | 15 s |
  | Group standings | 60 s |
  | Matches of a group (round dates, crests) | 5 min |
  | Competitions, groups, rounds | 1 h |

  Responses carry `X-Cache: HIT|MISS`. The cache only works on the custom domain (always `MISS` on workers.dev, previews and local development).
- **Free plan budget**: every `/api` request counts towards the 100,000 Worker requests/day, even when served from cache. A live viewer polls every 5 s (12/min), so the daily budget is roughly 8,300 viewer-minutes of live scoreboard. If the Worker fails (quota exhausted, 429/5xx or network error), `src/api/client.ts` falls back to calling `api.leverade.com` directly for 10 minutes before trying the Worker again.
- **Coming soon mode (`COMING_SOON = "true"`, current setting)**: the site is closed to the public until the Federation gives permission. Everyone sees a "Próximamente" page and `/api/*` answers 403, so nobody else generates requests to Clupik. To get in, visit `/access/<PREVIEW_KEY>` once: it sets a one-year cookie (`vcl_access`, a hash of the key) and the full site works as usual; `/exit` removes it. The key is a Worker secret (`npx wrangler secret put PREVIEW_KEY`), never in the repo. Icons, `/.well-known/` (Android app) and `robots.txt` stay public. While closed, `run_worker_first` is `true` (every file goes through the Worker); to reopen, set `COMING_SOON` to `"false"` and restore the route list noted in `wrangler.jsonc`.
- **Anonymous statistics**: when a matchday, standings table or match is opened, the app sends `POST /api/view` with only the competition, group, round and match IDs (no IP, cookie or user identifier, so no consent banner is needed). The Worker writes it to Workers Analytics Engine (dataset `voley_canarias_live`, binding `STATS`; free plan: 100,000 data points/day). Visits made with the owner's access cookie are flagged as internal and excluded by default.
- **Private stats page (`/stats`)**: only with the access cookie (`/access/<key>`), whether the site is open or closed; otherwise 404. Shows visits by category, competition and group for the last 7/30/90 days. It queries the Analytics Engine SQL API, which needs `CF_ACCOUNT_ID` (in `wrangler.jsonc`) and the secret `CF_API_TOKEN` (a custom API token with *Account Analytics: Read*: `npx wrangler secret put CF_API_TOKEN`). Names are resolved from the API at query time, so only IDs are stored.
- While `ALLOW_INDEXING` is `"false"` (current setting), the main domain is blocked too: `robots.txt` disallows everything and every page carries `X-Robots-Tag: noindex` (Worker pages from the Worker, static ones from the `/*` rule in `public/_headers`). To let search engines in, set it to `"true"` **and** remove that rule from `public/_headers`.

## Running locally
Create `.dev.vars` (not committed) with the local settings and a local access key:
```
SITE_URL=http://localhost:5173
PREVIEW_KEY=test
```
```bash
npm install
npm run dev        # Vite + the Worker in workerd; open http://localhost:5173/access/test, then http://localhost:5173
npm test           # unit tests (Vitest): URLs, texts, selection, match normalization, refresh intervals
npm run typecheck  # TypeScript
npm run build      # type check + production build (dist/)
npm run preview    # the production build in workerd, with the service worker
```
The service worker is only registered in production builds (`npm run preview` or deployed).

## Deploying
Preview URLs are currently disabled (`"preview_urls": false` in `wrangler.jsonc`) so nothing bypasses the coming soon page; set it to `true` and deploy before using a preview.
```bash
npm run build && npx wrangler versions upload --preview-alias <branch>   # preview, does not touch production
npm run deploy                                                           # build + production
```

**Staging** (`env.staging` in `wrangler.jsonc`): a separate Worker, `voleycanariaslive-staging`, on workers.dev with the coming soon gate on and no analytics dataset (its visits are not stored). It has its own access key:
```bash
npm run deploy:staging                                              # CLOUDFLARE_ENV=staging build + deploy
npx wrangler secret put PREVIEW_KEY --name voleycanariaslive-staging # once; then open /access/<key> on the workers.dev URL
```
The environment is chosen at build time (`CLOUDFLARE_ENV`), so always deploy through the npm scripts: `npm run deploy` rebuilds for production.

## Structure
```
index.html                   ← Vite entry; the Worker rewrites lang, title, description and colours
vite.config.ts               ← React, Tailwind, Cloudflare and PWA plugins
public/                      ← icons, _headers, .well-known (Android app), fallback manifest
src/
  main.tsx  router.tsx       ← entry point and routes (/:lang/*)
  styles.css                 ← Tailwind theme, base styles, custom variants (portrait-sm, fs)
  sw.ts                      ← service worker
  shared/                    ← shared with the Worker
    federations.ts           ← federation registry
    urls.ts                  ← URLs: build, parse, switch language, page titles
    i18n/                    ← es.ts, en.ts (texts) and languages
  api/                       ← Clupik client (client.ts), queries (leverade.ts), normalization, types, TanStack Query hooks (queries.ts)
  lib/                       ← pure logic: dates, selection, rounds, match, favourites, stats beacon
  i18n/                      ← language context (useI18n) and date formatting
  hooks/                     ← one hook per file (home selection and URL, favourites, wake lock, install prompt…)
  components/                ← one small component per file: ui, layout, filters, round, home, match, match-card,
                               standings, scoreboard, install
  pages/                     ← home (filters, tabs, matches, standings) and match (scoreboard)
worker/                      ← Cloudflare Worker (Hono)
  index.js                   ← routing only: wires middlewares and routes; / → /es or /en
  config.js                  ← constants (API URL, User-Agent, cache times)
  middleware/site.js         ← federation, canonical domain and whether pages are indexable
  middleware/access.js       ← owner access: /access/<key>, /exit, requireAccess
  middleware/coming-soon.js  ← coming soon gate
  pages/coming-soon.js       ← the "Próximamente" page
  pages/stats.js             ← the private stats page
  routes/api-proxy.js        ← /api/* proxy to Clupik with shared cache
  routes/seo-pages.js        ← meta tags and hreflang for /<lang>/calendar, /standings, /match (and old URLs → 301)
  routes/crawlers.js         ← robots.txt and sitemap.xml (both languages)
  routes/views.js            ← POST /api/view (anonymous statistics)
  routes/stats.js            ← /stats (queries Analytics Engine)
  lib/leverade.js            ← Worker's own API calls (pagination, JSON:API relations)
  lib/escape.js              ← HTML/XML escaping
  lib/analytics.js           ← Analytics Engine SQL API
  lib/names.js               ← competition, category and group names for the stats
  lib/branding.js            ← federation branding and language of the HTML, /manifest.webmanifest
```
