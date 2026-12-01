// /robots.txt y /sitemap.xml
import { calendarPath, standingsPath } from '../../js/urls.js';
import { SITEMAP_CACHE_S } from '../config.js';
import { api, apiAll } from '../lib/leverade.js';
import { xmlEsc } from '../lib/escape.js';

export function robots(c) {
  const { site, indexable } = c.var;
  const body = indexable ? `User-agent: *\nAllow: /\n\nSitemap: ${site}/sitemap.xml\n` : 'User-agent: *\nDisallow: /\n';
  return new Response(body, { headers: { 'Content-Type': 'text/plain; charset=utf-8', 'Cache-Control': 'public, max-age=3600' } });
}

export async function sitemap(c) {
  const { site, fed } = c.var;
  const MANAGER_ID = fed.managerId;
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
  c.executionCtx.waitUntil(cache.put(key, res.clone()));
  return res;
}
