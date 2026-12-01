// Worker de Cloudflare: sirve la web estática (binding ASSETS) y, en las páginas con URL propia,
// inserta en el HTML el título, la descripción, la URL canónica, Open Graph y datos estructurados
// para que buscadores y redes sociales vean cada página sin ejecutar JavaScript.
// También genera /sitemap.xml y /robots.txt, y hace de intermediario con caché para la API (/api/*).
import { SITE_NAME, calendarPath, standingsPath, matchPath, parsePath, roundLabel, titles } from '../js/urls.js';

const API = 'https://api.leverade.com';
const MANAGER_ID = '288589'; // Federación Canaria de Voleibol
const TZ = 'Atlantic/Canary';
const API_CACHE_S = 120;
const SITEMAP_CACHE_S = 6 * 3600;
// Nos identificamos ante Clupik/Leverade en todas las consultas
const UA = 'VoleyCanariasLive/1.0 (+https://voleycanariaslive.stream)';

export default {
  async fetch(request, env, ctx) {
    const url = new URL(request.url);
    const site = (env.SITE_URL || url.origin).replace(/\/$/, '');
    // Solo el dominio principal se indexa (workers.dev y las previews no), y solo si ALLOW_INDEXING no es "false".
    // Con "false" se bloquea todo: robots.txt con Disallow y X-Robots-Tag: noindex en las páginas del Worker.
    // Las páginas estáticas (/, …) llevan noindex desde _headers: hay que quitarlo de allí al reactivar.
    const indexable = url.origin === site && env.ALLOW_INDEXING !== 'false';

    // Web cerrada al público (página «Próximamente»); se entra por /acceso/<PREVIEW_KEY>
    if (env.COMING_SOON === 'true') {
      const gated = await comingSoonGate(request, env, url);
      if (gated) return gated;
    }

    if (url.pathname.startsWith('/api/')) return apiProxy(request, url, ctx);
    if (url.pathname === '/robots.txt') return robots(site, indexable);
    if (url.pathname === '/sitemap.xml') return sitemap(request, site, ctx);

    const p = parsePath(url.pathname);
    if (p.type === 'match' || p.type === 'calendar' || p.type === 'standings') return page(request, env, url, p, site, indexable);
    return env.ASSETS.fetch(request);
  },
};

// ---------- «Próximamente» (web cerrada al público) ----------
// Con COMING_SOON = "true" solo ve la web quien tenga la cookie de acceso, que se obtiene visitando
// /acceso/<PREVIEW_KEY> (secreto de Cloudflare: npx wrangler secret put PREVIEW_KEY). /salir la borra.
// Sin cookie, /api/* no responde, así que nadie más genera consultas a Clupik.
const ACCESS_COOKIE = 'vcl_access';
const ACCESS_MAX_AGE = 365 * 24 * 3600;
// Lo que puede verse sin acceso: lo que usa la página «Próximamente» y lo que necesita la app de Android
const OPEN_PATHS = /^\/(icons\/|\.well-known\/|robots\.txt$)/;

async function comingSoonGate(request, env, url) {
  const key = env.PREVIEW_KEY;
  // La cookie guarda un hash de la clave, nunca la clave
  const token = key ? await sha256Hex(`vcl-access:${key}`) : null;
  const cookie = `${ACCESS_COOKIE}=%s; Path=/; Secure; HttpOnly; SameSite=Lax; Max-Age=%d`;

  if (url.pathname.startsWith('/acceso/')) {
    if (!token || url.pathname.slice('/acceso/'.length) !== key) return comingSoonPage();
    return new Response(null, { status: 302, headers: { Location: '/', 'Set-Cookie': cookie.replace('%s', token).replace('%d', ACCESS_MAX_AGE), 'Cache-Control': 'no-store' } });
  }
  if (url.pathname === '/salir') {
    return new Response(null, { status: 302, headers: { Location: '/', 'Set-Cookie': cookie.replace('%s', '').replace('%d', 0), 'Cache-Control': 'no-store' } });
  }
  if (token && readCookie(request, ACCESS_COOKIE) === token) return null; // acceso concedido
  if (OPEN_PATHS.test(url.pathname)) return null;
  if (url.pathname.startsWith('/api/')) {
    return new Response('{"error":"no disponible"}', { status: 403, headers: { 'Content-Type': 'application/json', 'Cache-Control': 'no-store', 'X-Robots-Tag': 'noindex' } });
  }
  return comingSoonPage();
}

function readCookie(request, name) {
  const m = (request.headers.get('Cookie') || '').match(new RegExp(`(?:^|;\\s*)${name}=([^;]*)`));
  return m ? m[1] : null;
}

async function sha256Hex(text) {
  const buf = await crypto.subtle.digest('SHA-256', new TextEncoder().encode(text));
  return [...new Uint8Array(buf)].map((b) => b.toString(16).padStart(2, '0')).join('');
}

function comingSoonPage() {
  return new Response(COMING_SOON_HTML, {
    headers: { 'Content-Type': 'text/html; charset=utf-8', 'Cache-Control': 'no-store', 'X-Robots-Tag': 'noindex' },
  });
}

const COMING_SOON_HTML = `<!doctype html>
<html lang="es">
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width, initial-scale=1, viewport-fit=cover">
  <title>${SITE_NAME} · Próximamente</title>
  <meta name="robots" content="noindex">
  <meta name="theme-color" content="#0b1530">
  <link rel="icon" href="/icons/icon.svg" type="image/svg+xml">
  <style>
    :root { color-scheme: dark; }
    * { box-sizing: border-box; }
    body {
      margin: 0; min-height: 100dvh; display: grid; place-items: center; padding: 24px 16px;
      font-family: system-ui, -apple-system, "Segoe UI", Roboto, sans-serif; color: #eef2ff; text-align: center;
      background: radial-gradient(1200px 600px at 50% -200px, #14275a 0%, #070e22 60%) fixed, #070e22;
    }
    main { max-width: 440px; display: grid; gap: 14px; justify-items: center; }
    img { width: 72px; height: 72px; }
    h1 { margin: 0; font-size: 24px; font-weight: 700; }
    h1 b { color: #ffcc00; }
    .soon { margin: 0; display: inline-block; padding: 6px 14px; border-radius: 999px; font-size: 13px; font-weight: 700; letter-spacing: .8px; text-transform: uppercase; color: #0b1530; background: #ffcc00; }
    p { margin: 0; color: #cfd7f3; line-height: 1.55; }
    small { color: #8f9cc4; }
    a { color: #1e88ff; }
  </style>
</head>
<body>
  <main>
    <img src="/icons/icon.svg" alt="" width="72" height="72">
    <h1>Voley Canarias <b>Live</b></h1>
    <p class="soon">Próximamente</p>
    <p>Marcadores de voleibol en directo para seguir los partidos desde la grada, en cualquier móvil y sin instalar nada.</p>
    <small>Contacto: <a href="mailto:hello@voleycanariaslive.stream">hello@voleycanariaslive.stream</a></small>
  </main>
</body>
</html>
`;

// ---------- páginas ----------
const META = { match: matchMeta, calendar: calendarMeta, standings: standingsMeta };

async function page(request, env, url, p, site, indexable) {
  let meta, notFound = false;
  try {
    meta = await META[p.type](p.id);
    notFound = !meta;
  } catch (e) {
    console.error(`meta ${p.type} ${p.id}:`, e?.stack || e);
    meta = null; // API caída: servimos la app tal cual y que pinte ella
  }
  // El texto de la URL es decorativo: si no es el canónico, redirigimos
  if (meta && meta.path !== url.pathname) return Response.redirect(url.origin + meta.path + url.search, 301);

  const shell = await env.ASSETS.fetch(new Request(new URL('/', url)));
  const headers = new Headers(shell.headers);
  headers.set('Cache-Control', 'no-cache');
  headers.delete('ETag');
  headers.delete('X-Robots-Tag'); // la decide el Worker, no la regla de _headers
  if (!indexable || notFound) headers.set('X-Robots-Tag', 'noindex');
  const res = new Response(shell.body, { status: notFound ? 404 : 200, headers });
  if (!meta) return res;

  const canonical = site + meta.path;
  const tags = [
    `<link rel="canonical" href="${attr(canonical)}">`,
    `<meta property="og:site_name" content="${attr(SITE_NAME)}">`,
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

async function matchMeta(id) {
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
    title: titles.match(home, away, t),
    description,
    jsonld: {
      '@context': 'https://schema.org',
      '@type': 'SportsEvent',
      name: `${home} vs ${away}`,
      sport: 'Voleibol',
      description,
      startDate: ymd ? (hasTime ? `${ymd}T${hm}:00${tzOffset(ymd, hm)}` : ymd) : undefined,
      eventStatus: `https://schema.org/${a.canceled ? 'EventCancelled' : a.postponed ? 'EventPostponed' : 'EventScheduled'}`,
      eventAttendanceMode: 'https://schema.org/OfflineEventAttendanceMode',
      location,
      homeTeam: { '@type': 'SportsTeam', name: home },
      awayTeam: { '@type': 'SportsTeam', name: away },
      organizer: { '@type': 'SportsOrganization', name: 'Federación Canaria de Voleibol' },
    },
  };
}

async function calendarMeta(id) {
  const doc = await api(`/rounds?filter=id:${id}&include=group.tournament`);
  const r = doc.data?.[0];
  if (!r) return null;
  const rel = relations(doc);
  const g = rel(r, 'group'), t = g && rel(g, 'tournament');
  const tn = t?.attributes.name || '', gn = g?.attributes.name || '', rn = r.attributes.name;
  return {
    path: calendarPath(tn, gn, id),
    title: titles.calendar(tn, gn, rn),
    description: `Partidos, horarios, pabellones y resultados de la ${roundLabel(rn)} de ${tn} (${gn}). Marcadores en directo de la Federación Canaria de Voleibol.`,
  };
}

async function standingsMeta(id) {
  const doc = await api(`/groups?filter=id:${id}&include=tournament`);
  const g = doc.data?.[0];
  if (!g) return null;
  const t = relations(doc)(g, 'tournament');
  const tn = t?.attributes.name || '', gn = g.attributes.name;
  return {
    path: standingsPath(tn, gn, id),
    title: titles.standings(tn, gn),
    description: `Clasificación actualizada de ${tn} (${gn}): puntos, partidos jugados, ganados y perdidos, y sets y puntos a favor y en contra.`,
  };
}

// ---------- intermediario de la API (/api/*) ----------
// Todos los usuarios comparten la misma respuesta mientras dura su TTL, así que a Clupik le llega
// como mucho una consulta por TTL y centro de datos de Cloudflare, haya los usuarios que haya.
// Nota: caches.default solo funciona en el dominio propio (en workers.dev y en local siempre es MISS).
const API_PATHS = /^\/(tournaments|groups|rounds|matches)$|^\/groups\/\d+\/standings$/;

/** Segundos que se reutiliza cada consulta (ver las funciones de js/api.js) */
function apiTtl(path, search) {
  const q = decodeURIComponent(search);
  if (path === '/matches') {
    if (/filter=id:/.test(q)) return 4;                 // un partido (marcador en directo)
    if (/date[<>]|round\.id:/.test(q)) return 15;       // partidos de una jornada o de un día
    return 300;                                         // partidos de un grupo (fechas de jornadas, escudos)
  }
  if (path.endsWith('/standings')) return 60;           // clasificación
  return 3600;                                          // competiciones, grupos y jornadas
}

async function apiProxy(request, url, ctx) {
  const path = url.pathname.slice(4); // quita "/api"
  if (request.method !== 'GET' || !API_PATHS.test(path)) return new Response('Not found', { status: 404 });

  const ttl = apiTtl(path, url.search);
  const cache = caches.default;
  const key = new Request(url.toString());
  let res = await cache.match(key);
  let hit = !!res;
  if (!res) {
    let upstream;
    try {
      upstream = await fetch(API + path + url.search, { headers: { Accept: 'application/vnd.api+json', 'User-Agent': UA } });
    } catch {
      return new Response('Bad gateway', { status: 502 });
    }
    if (!upstream.ok) {
      // Errores sin caché: el navegador decidirá si reintenta directo
      return new Response(upstream.body, { status: upstream.status, headers: { 'Content-Type': upstream.headers.get('Content-Type') || 'text/plain', 'Cache-Control': 'no-store' } });
    }
    // El cuerpo pasa tal cual, sin parsear (el plan gratuito da 10 ms de CPU por petición)
    res = new Response(upstream.body, {
      headers: { 'Content-Type': upstream.headers.get('Content-Type') || 'application/vnd.api+json', 'Cache-Control': `public, max-age=${ttl}` },
    });
    ctx.waitUntil(cache.put(key, res.clone()));
  }
  const out = new Response(res.body, res);
  out.headers.set('X-Cache', hit ? 'HIT' : 'MISS');
  out.headers.set('X-Robots-Tag', 'noindex');
  return out;
}

// ---------- sitemap y robots ----------
function robots(site, indexable) {
  const body = indexable ? `User-agent: *\nAllow: /\n\nSitemap: ${site}/sitemap.xml\n` : 'User-agent: *\nDisallow: /\n';
  return new Response(body, { headers: { 'Content-Type': 'text/plain; charset=utf-8', 'Cache-Control': 'public, max-age=3600' } });
}

async function sitemap(request, site, ctx) {
  const cache = caches.default;
  const key = new Request(new URL('/sitemap.xml', site));
  const hit = await cache.match(key);
  if (hit) return hit;

  // Competiciones en curso → sus grupos (clasificación) y sus jornadas (calendario)
  const live = await api(`/tournaments?filter=manager.id:${MANAGER_ID},status:in_progress&page[size]=100`);
  const tours = new Map((live.data || []).map((t) => [t.id, t.attributes.name]));
  const seasons = [...new Set((live.data || []).map((t) => t.relationships.season.data.id))];
  const urls = [`${site}/`];
  await Promise.all(seasons.map(async (s) => {
    const [groups, rounds] = await Promise.all([
      apiAll(`/groups?filter=tournament.season.id:${s},tournament.manager.id:${MANAGER_ID}`),
      apiAll(`/rounds?filter=group.tournament.season.id:${s},group.tournament.manager.id:${MANAGER_ID}`),
    ]);
    const gs = new Map();
    for (const g of groups) {
      const tn = tours.get(g.relationships.tournament?.data?.id);
      if (!tn) continue; // competición finalizada
      gs.set(g.id, { tn, gn: g.attributes.name });
      urls.push(site + standingsPath(tn, g.attributes.name, g.id));
    }
    for (const r of rounds) {
      const g = gs.get(r.relationships.group?.data?.id);
      if (g) urls.push(site + calendarPath(g.tn, g.gn, r.id));
    }
  }));

  const xml = `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${urls.map((u) => `  <url><loc>${xmlEsc(u)}</loc></url>`).join('\n')}\n</urlset>\n`;
  const res = new Response(xml, { headers: { 'Content-Type': 'application/xml; charset=utf-8', 'Cache-Control': `public, max-age=${SITEMAP_CACHE_S}` } });
  ctx.waitUntil(cache.put(key, res.clone()));
  return res;
}

// ---------- utilidades ----------
async function api(path) {
  // Sin Accept de JSON:API la API responde 415
  const res = await fetch(API + path, { headers: { Accept: 'application/vnd.api+json', 'User-Agent': UA }, cf: { cacheTtl: API_CACHE_S, cacheEverything: true } });
  if (!res.ok) throw new Error(`API ${res.status}`);
  return res.json();
}

async function apiAll(path) {
  const sep = path.includes('?') ? '&' : '?';
  let page = 1, data = [];
  for (;;) {
    const doc = await api(`${path}${sep}page[size]=100&page[number]=${page}`);
    data = data.concat(doc.data || []);
    if (!doc.links?.next || (doc.data || []).length < 100) return data;
    page++;
  }
}

function relations(doc) {
  const idx = new Map((doc.included || []).map((r) => [`${r.type}:${r.id}`, r]));
  return (res, name) => {
    const d = res?.relationships?.[name]?.data;
    if (Array.isArray(d)) return d.map((x) => idx.get(`${x.type}:${x.id}`)).filter(Boolean);
    return d ? idx.get(`${d.type}:${d.id}`) || null : null;
  };
}

/** Desfase horario de Canarias en esa fecha: "+00:00" (invierno) o "+01:00" (verano) */
function tzOffset(ymd, hm) {
  const name = new Intl.DateTimeFormat('en-US', { timeZone: TZ, timeZoneName: 'longOffset' })
    .formatToParts(new Date(`${ymd}T${hm}:00Z`)).find((x) => x.type === 'timeZoneName')?.value || 'GMT';
  return name === 'GMT' ? '+00:00' : name.replace('GMT', '');
}

const attr = (s) => String(s).replace(/&/g, '&amp;').replace(/"/g, '&quot;').replace(/</g, '&lt;');
const xmlEsc = (s) => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;');
