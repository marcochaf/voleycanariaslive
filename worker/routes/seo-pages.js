// Páginas con URL propia (/partido/…, /calendario/…, /clasificacion/…): devuelve index.html con
// el título, la descripción, la URL canónica, Open Graph y datos estructurados de cada página,
// para que buscadores y redes sociales la vean sin ejecutar JavaScript.
import { calendarPath, standingsPath, matchPath, roundLabel, pageTitles } from '../../js/urls.js';
import { api, relations } from '../lib/leverade.js';
import { attr } from '../lib/escape.js';
import { brandHtml } from '../lib/branding.js';

const META = { match: matchMeta, calendar: calendarMeta, standings: standingsMeta };

/** p = resultado de parsePath() (tipo e ID de la página) */
export async function seoPage(c, p) {
  const url = new URL(c.req.url);
  const { site, indexable, fed } = c.var;
  let meta, notFound = false;
  try {
    meta = await META[p.type](p.id, fed);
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
  const res = brandHtml(new Response(shell.body, { status: notFound ? 404 : 200, headers }), fed);
  if (!meta) return res;

  const canonical = site + meta.path;
  const tags = [
    `<link rel="canonical" href="${attr(canonical)}">`,
    `<meta property="og:site_name" content="${attr(fed.siteName)}">`,
    `<meta property="og:type" content="website">`,
    `<meta property="og:locale" content="es_ES">`,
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

async function matchMeta(id, fed) {
  const doc = await api(`/matches?filter=id:${id}&include=teams,results,facility,round.group.tournament`);
  const m = doc.data?.[0];
  if (!m) return null;
  const rel = relations(doc);
  const a = m.attributes;
  const teams = rel(m, 'teams');
  const teamName = (tid) => teams.find((t) => t.id === tid)?.attributes.name || 'Por determinar';
  const homeId = m.meta?.home_team, awayId = m.meta?.away_team;
  const home = teamName(homeId), away = teamName(awayId);
  const round = rel(m, 'round'), group = round && rel(round, 'group'), tournament = group && rel(group, 'tournament');
  const t = tournament?.attributes.name || '', g = group?.attributes.name || '', r = round?.attributes.name || '';
  const facility = rel(m, 'facility')?.attributes;

  const when = (a.datetime || a.date || '').replace('T', ' ');
  const ymd = when.slice(0, 10), hm = when.slice(11, 16);
  const hasTime = hm && hm !== '00:00';
  const day = ymd ? new Date(ymd + 'T12:00:00Z').toLocaleDateString('es-ES', { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric', timeZone: 'UTC' }) : '';

  // Resultado en sets (resultados del partido, sin periodo)
  const res = rel(m, 'results').filter((x) => !x.relationships?.period?.data);
  const sets = (tid) => res.find((x) => x.relationships?.team?.data?.id === tid)?.attributes.value;
  const score = a.finished && sets(homeId) != null ? `${sets(homeId)}-${sets(awayId)}` : '';

  const place = facility?.name ? ` en ${facility.name}${facility.city ? ` (${facility.city})` : ''}` : '';
  const ctxTxt = [t, g, r && roundLabel(r)].filter(Boolean).join(', ');
  const description = score
    ? `Resultado ${home} ${score} ${away}, ${ctxTxt}. Jugado el ${day}${place}. Marcador set a set.`
    : `${home} vs ${away}, ${ctxTxt}: ${day}${hasTime ? ` a las ${hm}` : ''}${place}. Sigue el marcador en directo.`;

  const location = facility?.name ? {
    '@type': 'Place',
    name: facility.name,
    address: { '@type': 'PostalAddress', streetAddress: facility.address || undefined, postalCode: facility.postal_code || undefined, addressLocality: facility.city || undefined, addressRegion: facility.province || undefined, addressCountry: 'ES' },
  } : undefined;

  return {
    path: matchPath(home, away, id),
    title: pageTitles(fed.siteName).match(home, away, t),
    description,
    jsonld: {
      '@context': 'https://schema.org',
      '@type': 'SportsEvent',
      name: `${home} vs ${away}`,
      sport: 'Voleibol',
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

async function calendarMeta(id, fed) {
  const doc = await api(`/rounds?filter=id:${id}&include=group.tournament`);
  const r = doc.data?.[0];
  if (!r) return null;
  const rel = relations(doc);
  const g = rel(r, 'group'), t = g && rel(g, 'tournament');
  const tn = t?.attributes.name || '', gn = g?.attributes.name || '', rn = r.attributes.name;
  return {
    path: calendarPath(tn, gn, id),
    title: pageTitles(fed.siteName).calendar(tn, gn, rn),
    description: `Partidos, horarios, pabellones y resultados de la ${roundLabel(rn)} de ${tn} (${gn}). Marcadores en directo de la ${fed.federation}.`,
  };
}

async function standingsMeta(id, fed) {
  const doc = await api(`/groups?filter=id:${id}&include=tournament`);
  const g = doc.data?.[0];
  if (!g) return null;
  const t = relations(doc)(g, 'tournament');
  const tn = t?.attributes.name || '', gn = g.attributes.name;
  return {
    path: standingsPath(tn, gn, id),
    title: pageTitles(fed.siteName).standings(tn, gn),
    description: `Clasificación actualizada de ${tn} (${gn}): puntos, partidos jugados, ganados y perdidos, y sets y puntos a favor y en contra.`,
  };
}

/** Desfase horario de la zona de la federación en esa fecha, p. ej. "+00:00" o "+01:00" en Canarias */
function tzOffset(ymd, hm, tz) {
  const name = new Intl.DateTimeFormat('en-US', { timeZone: tz, timeZoneName: 'longOffset' })
    .formatToParts(new Date(`${ymd}T${hm}:00Z`)).find((x) => x.type === 'timeZoneName')?.value || 'GMT';
  return name === 'GMT' ? '+00:00' : name.replace('GMT', '');
}
