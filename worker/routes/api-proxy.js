// Intermediario de la API (/api/*): reenvía a Clupik/Leverade y comparte cada respuesta con caché.
// Todos los usuarios comparten la misma respuesta mientras dura su TTL, así que a Clupik le llega
// como mucho una consulta por TTL y centro de datos de Cloudflare, haya los usuarios que haya.
// Nota: caches.default solo funciona en el dominio propio (en workers.dev y en local siempre es MISS).
import { API, UA } from '../config.js';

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

export async function apiProxy(c) {
  const url = new URL(c.req.url);
  const path = url.pathname.slice(4); // quita "/api"
  if (c.req.method !== 'GET' || !API_PATHS.test(path)) return new Response('Not found', { status: 404 });

  const ttl = apiTtl(path, url.search);
  const cache = caches.default;
  const key = new Request(url.toString());
  let res = await cache.match(key);
  const hit = !!res;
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
    c.executionCtx.waitUntil(cache.put(key, res.clone()));
  }
  const out = new Response(res.body, res);
  out.headers.set('X-Cache', hit ? 'HIT' : 'MISS');
  out.headers.set('X-Robots-Tag', 'noindex');
  return out;
}
