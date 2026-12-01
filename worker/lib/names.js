// Nombres de competiciones (con su categoría) y grupos de la temporada en curso, para las estadísticas.
// Las visitas se guardan solo con identificadores; los nombres se resuelven al consultar.
import { MANAGER_ID } from '../config.js';
import { api, apiAll, apiAllDoc, relations } from './leverade.js';

/** → { tours: Map(id → { name, category }), groups: Map(id → { name, tournamentId }) } */
export async function competitionNames() {
  const live = await api(`/tournaments?filter=manager.id:${MANAGER_ID},status:in_progress&page[size]=100`);
  const seasons = [...new Set((live.data || []).map((t) => t.relationships.season.data.id))];
  const tours = new Map(), groups = new Map();
  await Promise.all(seasons.map(async (s) => {
    const [tdoc, gs] = await Promise.all([
      apiAllDoc(`/tournaments?filter=manager.id:${MANAGER_ID},season.id:${s}&include=category`),
      apiAll(`/groups?filter=tournament.season.id:${s},tournament.manager.id:${MANAGER_ID}`),
    ]);
    const rel = relations(tdoc);
    for (const t of tdoc.data) {
      const cat = rel(t, 'category')?.attributes.name?.replace(/ Voleibol$/, '') || 'Otras';
      tours.set(t.id, { name: t.attributes.name, category: cat });
    }
    for (const g of gs) groups.set(g.id, { name: g.attributes.name, tournamentId: g.relationships.tournament?.data?.id });
  }));
  return { tours, groups };
}
