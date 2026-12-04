// GET /stats: estadísticas privadas de categorías, competiciones y grupos más vistos.
// Protegida con requireAccess (solo con la cookie de acceso, esté la web abierta o cerrada).
import { sql, STATS_DATASET } from '../lib/analytics.js';
import { competitionNames } from '../lib/names.js';
import { statsPage, statsSetupPage } from '../pages/stats.js';
import { DEFAULT_FEDERATION } from '../../src/shared/federations.ts';

const PERIODS = [7, 30, 90];

export async function stats(c) {
  const fed = c.var.fed;
  if (!c.env.CF_ACCOUNT_ID || !c.env.CF_API_TOKEN) return statsSetupPage(fed);

  const days = PERIODS.includes(Number(c.req.query('dias'))) ? Number(c.req.query('dias')) : 30;
  const own = c.req.query('propias') === '1';
  // Solo valores validados arriba entran en la consulta
  // Solo las visitas de la federación de este dominio (las antiguas, sin federación, son de la de por defecto)
  const fedFilter = fed.id === DEFAULT_FEDERATION ? `(blob7 = '${fed.id}' OR blob7 = '')` : `blob7 = '${fed.id}'`;
  const where = `timestamp > NOW() - INTERVAL '${days}' DAY AND ${fedFilter}${own ? '' : " AND blob6 = '0'"}`;
  const from = `FROM ${STATS_DATASET} WHERE ${where}`;

  let byGroup, byView, byDay, names;
  try {
    [byGroup, byView, byDay, names] = await Promise.all([
      sql(c.env, `SELECT blob2 AS t, blob3 AS g, SUM(_sample_interval) AS n ${from} GROUP BY t, g ORDER BY n DESC LIMIT 1000`),
      sql(c.env, `SELECT blob1 AS v, SUM(_sample_interval) AS n ${from} GROUP BY v`),
      sql(c.env, `SELECT toDate(timestamp) AS d, SUM(_sample_interval) AS n ${from} GROUP BY d ORDER BY d DESC`),
      competitionNames(fed.managerId).catch(() => ({ tours: new Map(), groups: new Map() })),
    ]);
  } catch (e) {
    console.error('stats:', e?.stack || e);
    return statsPage({ fed, days, own, error: String(e.message || e) });
  }

  // Agregamos por categoría, competición y grupo a partir de las filas (competición, grupo)
  const sum = (map, key, n, make) => { const r = map.get(key) || make(); r.n += n; map.set(key, r); };
  const cats = new Map(), tours = new Map(), groups = new Map();
  for (const row of byGroup) {
    const n = Number(row.n) || 0;
    const t = names.tours.get(row.t);
    const tName = t?.name || `Competición ${row.t}`;
    sum(cats, t?.category || 'Sin datos de la temporada actual', n, () => ({ n: 0 }));
    sum(tours, row.t, n, () => ({ n: 0, name: tName, category: t?.category || '' }));
    if (row.g) {
      const g = names.groups.get(row.g);
      sum(groups, row.g, n, () => ({ n: 0, id: row.g, name: g?.name || `Grupo ${row.g}`, tournament: tName }));
    }
  }
  const sorted = (map, toRow) => [...map.entries()].map(toRow).sort((a, b) => b.n - a.n);

  return statsPage({
    fed,
    days,
    own,
    total: byView.reduce((s, r) => s + (Number(r.n) || 0), 0),
    byView: Object.fromEntries(byView.map((r) => [r.v, Number(r.n) || 0])),
    categories: sorted(cats, ([name, r]) => ({ name, n: r.n })),
    tournaments: sorted(tours, ([, r]) => r),
    groups: sorted(groups, ([, r]) => r),
    daily: byDay.map((r) => ({ day: String(r.d).slice(0, 10), n: Number(r.n) || 0 })),
  });
}
