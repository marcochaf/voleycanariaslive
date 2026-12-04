// Páginas con URL propia (/<idioma>/match/…, /<idioma>/calendar/…, /<idioma>/standings/…): devuelve index.html
// con el título, la descripción, la URL canónica, las versiones en otros idiomas (hreflang), Open Graph
// y datos estructurados de cada página, para que buscadores y redes sociales la vean sin ejecutar JavaScript.
// Las URLs antiguas sin idioma (/partido/…) llegan con lang "es" y se redirigen a la canónica.
import { calendarPath, standingsPath, matchPath, roundLabel, pageTitles, withLang } from '../../src/shared/urls.ts';
import { LANGS, DEFAULT_LANG, LOCALES, OG_LOCALES, MESSAGES } from '../../src/shared/i18n/index.ts';
import { api, relations } from '../lib/leverade.js';
import { attr } from '../lib/escape.js';
import { brandHtml } from '../lib/branding.js';

const META = { match: matchMeta, calendar: calendarMeta, standings: standingsMeta };

/** Enlaces a la misma página en cada idioma; x-default es la versión en el idioma por defecto */
export function alternateLinks(site, path) {
  return [
    ...LANGS.map((l) => `<link rel="alternate" hreflang="${l}" href="${attr(site + withLang(path, l))}">`),
    `<link rel="alternate" hreflang="x-default" href="${attr(site + withLang(path, DEFAULT_LANG))}">`,
  ];
}

/** p = resultado de parsePath() (tipo, idioma e ID de la página) */
export async function seoPage(c, p) {
  const url = new URL(c.req.url);
  const { site, indexable, fed } = c.var;
  const lang = p.lang;
  let meta, notFound = false;
  try {
    meta = await META[p.type](p.id, fed, lang);
    notFound = !meta;
  } catch (e) {
    console.error(`meta ${p.type} ${p.id}:`, e?.stack || e);
    meta = null; // API caída: servimos la app tal cual y que pinte ella
  }
  // El texto de la URL es decorativo: si no es el canónico, redirigimos
  if (meta && meta.path !== url.pathname) return Response.redirect(url.origin + meta.path + url.search, 301);

  const shell = await c.env.ASSETS.fetch(new Request(new URL('/', url)));
  const headers = new Headers(shell.headers);
  headers.set('Cache-Control', 'no-cache');
  headers.delete('ETag');
  headers.delete('X-Robots-Tag'); // la decide el Worker, no la regla de _headers
  if (!indexable || notFound) headers.set('X-Robots-Tag', 'noindex');
  // Primero la marca de la federación; después, encima, el título y los metadatos de la página
  const res = brandHtml(new Response(shell.body, { status: notFound ? 404 : 200, headers }), fed, lang);
  if (!meta) return res;

  const canonical = site + meta.path;
  const tags = [
    `<link rel="canonical" href="${attr(canonical)}">`,
    ...alternateLinks(site, meta.path),
    `<meta property="og:site_name" content="${attr(fed.siteName)}">`,
    `<meta property="og:type" content="website">`,
    `<meta property="og:locale" content="${OG_LOCALES[lang]}">`,
    ...LANGS.filter((l) => l !== lang).map((l) => `<meta property="og:locale:alternate" content="${OG_LOCALES[l]}">`),
    `<meta property="og:title" content="${attr(meta.title)}">`,
    `<meta property="og:description" content="${attr(meta.description)}">`,
    `<meta property="og:url" content="${attr(canonical)}">`,
    `<meta property="og:image" content="${attr(site)}/icons/icon-512.png">`,
    `<meta name="twitter:card" content="summary">`,
    meta.jsonld ? `<script type="application/ld+json">${JSON.stringify({ ...meta.jsonld, url: canonical }).replace(/</g, '\\u003c')}</script>` : '',
  ].join('\n  ');

  return new HTMLRewriter()
    .on('title', { element: (el) => el.setInnerContent(meta.title) })
    .on('meta[name="description"]', { element: (el) => el.setAttribute('content', meta.description) })
    .on('head', { element: (el) => el.append(`  ${tags}\n`, { html: true }) })
    .transform(res);
}

async function matchMeta(id, fed, lang) {
  const tx = MESSAGES[lang];
  const doc = await api(`/matches?filter=id:${id}&include=teams,results,facility,round.group.tournament`);
  const m = doc.data?.[0];
  if (!m) return null;
  const rel = relations(doc);
  const a = m.attributes;
  const teams = rel(m, 'teams');
  const teamName = (tid) => teams.find((t) => t.id === tid)?.attributes.name || tx.tbdTeam;
  const homeId = m.meta?.home_team, awayId = m.meta?.away_team;
  const home = teamName(homeId), away = teamName(awayId);
  const round = rel(m, 'round'), group = round && rel(round, 'group'), tournament = group && rel(group, 'tournament');
  const t = tournament?.attributes.name || '', g = group?.attributes.name || '', r = round?.attributes.name || '';
  const facility = rel(m, 'facility')?.attributes;

  const when = (a.datetime || a.date || '').replace('T', ' ');
  const ymd = when.slice(0, 10), hm = when.slice(11, 16);
  const hasTime = hm && hm !== '00:00';
  const day = ymd ? new Date(ymd + 'T12:00:00Z').toLocaleDateString(LOCALES[lang], { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric', timeZone: 'UTC' }) : '';

  // Resultado en sets (resultados del partido, sin periodo)
  const res = rel(m, 'results').filter((x) => !x.relationships?.period?.data);
  const sets = (tid) => res.find((x) => x.relationships?.team?.data?.id === tid)?.attributes.value;
  const score = a.finished && sets(homeId) != null ? `${sets(homeId)}-${sets(awayId)}` : '';

  const place = facility?.name ? tx.seo.place(facility.name, facility.city || '') : '';
  const ctxTxt = [t, g, r && roundLabel(r, lang)].filter(Boolean).join(', ');
  const description = score
    ? tx.seo.matchResult(home, score, away, ctxTxt, day, place)
    : tx.seo.matchPreview(home, away, ctxTxt, day, hasTime ? hm : '', place);

  const location = facility?.name ? {
    '@type': 'Place',
    name: facility.name,
    address: { '@type': 'PostalAddress', streetAddress: facility.address || undefined, postalCode: facility.postal_code || undefined, addressLocality: facility.city || undefined, addressRegion: facility.province || undefined, addressCountry: 'ES' },
  } : undefined;

  return {
    path: matchPath(lang, home, away, id),
    title: pageTitles(lang, fed.siteName).match(home, away, t),
    description,
    jsonld: {
      '@context': 'https://schema.org',
      '@type': 'SportsEvent',
      name: `${home} vs ${away}`,
      sport: tx.seo.sport,
      description,
      startDate: ymd ? (hasTime ? `${ymd}T${hm}:00${tzOffset(ymd, hm, fed.tz)}` : ymd) : undefined,
      eventStatus: `https://schema.org/${a.canceled ? 'EventCancelled' : a.postponed ? 'EventPostponed' : 'EventScheduled'}`,
      eventAttendanceMode: 'https://schema.org/OfflineEventAttendanceMode',
      location,
      homeTeam: { '@type': 'SportsTeam', name: home },
      awayTeam: { '@type': 'SportsTeam', name: away },
      organizer: { '@type': 'SportsOrganization', name: fed.federation },
    },
  };
}

async function calendarMeta(id, fed, lang) {
  const doc = await api(`/rounds?filter=id:${id}&include=group.tournament`);
  const r = doc.data?.[0];
  if (!r) return null;
  const rel = relations(doc);
  const g = rel(r, 'group'), t = g && rel(g, 'tournament');
  const tn = t?.attributes.name || '', gn = g?.attributes.name || '', rn = r.attributes.name;
  return {
    path: calendarPath(lang, tn, gn, id),
    title: pageTitles(lang, fed.siteName).calendar(tn, gn, rn),
    description: MESSAGES[lang].seo.calendarDescription(roundLabel(rn, lang), tn, gn, fed.federation),
  };
}

async function standingsMeta(id, fed, lang) {
  const doc = await api(`/groups?filter=id:${id}&include=tournament`);
  const g = doc.data?.[0];
  if (!g) return null;
  const t = relations(doc)(g, 'tournament');
  const tn = t?.attributes.name || '', gn = g.attributes.name;
  return {
    path: standingsPath(lang, tn, gn, id),
    title: pageTitles(lang, fed.siteName).standings(tn, gn),
    description: MESSAGES[lang].seo.standingsDescription(tn, gn),
  };
}

/** Desfase horario de la zona de la federación en esa fecha, p. ej. "+00:00" o "+01:00" en Canarias */
function tzOffset(ymd, hm, tz) {
  const name = new Intl.DateTimeFormat('en-US', { timeZone: tz, timeZoneName: 'longOffset' })
    .formatToParts(new Date(`${ymd}T${hm}:00Z`)).find((x) => x.type === 'timeZoneName')?.value || 'GMT';
  return name === 'GMT' ? '+00:00' : name.replace('GMT', '');
}
