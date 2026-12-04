// Consultas a Clupik/Leverade de la federación actual. Cada función devuelve datos ya normalizados.
// Las usa api/queries.ts (TanStack Query), que se encarga de la caché, los refrescos y las cancelaciones.
import { get, getAll } from './client';
import { relations } from './jsonapi';
import { normalizeMatch } from './normalize';
import type { Category, Group, GroupContext, Match, RequestOptions, Round, RoundContext, StandingRow } from './types';
import { currentFederation } from '../shared/federations';

const FED = currentFederation();
const MANAGER_ID = FED.managerId;
const NORMALIZE = { tz: FED.tz, region: FED.region };
const MATCH_INCLUDE = 'teams,results,periods.results,facility,round.group.tournament';

/** Torneos en curso de la temporada actual, agrupados por categoría. */
export async function fetchCategories(opts?: RequestOptions): Promise<Category[]> {
  const live = await get(`/tournaments?filter=manager.id:${MANAGER_ID},status:in_progress&page[size]=100`, opts);
  // Cada disciplina (pista, playa…) tiene su propia temporada: nos quedamos con la más reciente de cada una
  const latest = new Map<string, number>();
  for (const t of live.data || []) {
    const disc = (t.relationships?.discipline?.data as { id?: string } | undefined)?.id || '0';
    const season = +(t.relationships?.season?.data as { id: string }).id;
    if (!latest.has(disc) || season > latest.get(disc)!) latest.set(disc, season);
  }
  if (!latest.size) return [];
  const docs = await Promise.all([...new Set(latest.values())].map((s) =>
    getAll(`/tournaments?filter=manager.id:${MANAGER_ID},season.id:${s}&include=category&sort=order`, opts)));
  const doc = { data: docs.flatMap((d) => d.data), included: docs.flatMap((d) => d.included) };
  const rel = relations(doc);
  const cats = new Map<string, Category>();
  for (const t of doc.data) {
    // Fuera las competiciones ya finalizadas o canceladas
    if (t.attributes.status !== 'in_progress') continue;
    const c = rel(t, 'category');
    const key = c?.id || '0';
    if (!cats.has(key)) cats.set(key, { id: key, name: c?.attributes.name?.replace(/ Voleibol$/, '') || null, order: c?.attributes.order ?? 99, tournaments: [] });
    cats.get(key)!.tournaments.push({ id: t.id, name: t.attributes.name, gender: t.attributes.gender, order: t.attributes.order });
  }
  return [...cats.values()].sort((a, b) => a.order - b.order);
}

// Torneo si la fase o el nombre lo dicen (TORNEOS PRETEMPORADA, TORNEO APERTURA, CHALLENGE CUP, copa…) y las competiciones europeas (CEV).
// El campo `type` de la API no sirve: indica el formato (todos contra todos o eliminatoria),
// y muchos torneos se juegan en grupos todos contra todos.
const TOURNAMENT_RE = /torneo|copa|\bcup\b|\bcev\b/i;

export async function fetchGroups(tournamentId: string, opts?: RequestOptions): Promise<Group[]> {
  const doc = await getAll(`/groups?filter=tournament.id:${tournamentId}&sort=order`, opts);
  return doc.data.map((g) => {
    const { name, group: phase } = g.attributes;
    return { id: g.id, name, phase: phase || null, kind: TOURNAMENT_RE.test(`${phase || ''} ${name}`) ? 'tournament' : 'league' };
  });
}

// Escudos de los equipos de cada grupo (la clasificación solo trae id y nombre)
type TeamLogos = Map<string, string | null>;
const logosByGroup = new Map<string, TeamLogos>();
function rememberLogos(groupId: string, included: { type: string; id: string; meta?: Record<string, any> }[] = []): TeamLogos {
  const map = logosByGroup.get(groupId) || new Map();
  for (const t of included) if (t.type === 'team') map.set(String(t.id), t.meta?.avatar?.large || null);
  logosByGroup.set(groupId, map);
  return map;
}

/**
 * Jornadas de un grupo con el rango de fechas de sus partidos
 * (las jornadas no traen fecha propia en la API, así que la deducimos de los partidos).
 */
export async function fetchRounds(groupId: string, opts?: RequestOptions): Promise<Round[]> {
  const [rounds, matches] = await Promise.all([
    getAll(`/rounds?filter=group.id:${groupId}&sort=order`, opts),
    getAll(`/matches?filter=round.group.id:${groupId}&include=teams`, opts),
  ]);
  rememberLogos(groupId, matches.included);
  const dates = new Map<string, Pick<Round, 'from' | 'to' | 'total' | 'finished'> & { from: string; to: string }>();
  for (const m of matches.data) {
    if (m.attributes.rest) continue;
    const rid = (m.relationships?.round?.data as { id: string }).id;
    const d = String(m.attributes.datetime || m.attributes.date || '').slice(0, 10);
    if (!d) continue;
    const r = dates.get(rid) || { from: d, to: d, total: 0, finished: 0 };
    if (d < r.from) r.from = d;
    if (d > r.to) r.to = d;
    r.total++;
    if (m.attributes.finished) r.finished++;
    dates.set(rid, r);
  }
  return rounds.data
    .map((r) => ({ id: r.id, name: r.attributes.name, order: r.attributes.order, ...(dates.get(r.id) || { from: null, to: null, total: 0, finished: 0 }) }))
    .sort((a, b) => a.order - b.order);
}

/** Clasificación de un grupo. Devuelve [] si el grupo no tiene clasificación (p. ej. eliminatorias). */
export async function fetchStandings(groupId: string, opts?: RequestOptions): Promise<StandingRow[]> {
  const [doc, logos] = await Promise.all([
    get(`/groups/${groupId}/standings`, opts),
    logosByGroup.get(groupId)
      ?? getAll(`/matches?filter=round.group.id:${groupId}&include=teams`, opts).then((d) => rememberLogos(groupId, d.included)),
  ]);
  const rows: any[] = doc.meta?.standingsrows || [];
  return rows
    .map((r): StandingRow => {
      const s: Record<string, number> = Object.fromEntries((r.standingsstats || []).map((x: any) => [x.type, x.value]));
      const id = String(r.id);
      return {
        id,
        position: r.position,
        name: r.name,
        logo: logos.get(id) || null,
        points: s.score ?? 0,
        played: s.played_matches ?? 0,
        won: s.won_matches ?? 0,
        lost: s.lost_matches ?? 0,
        setsFor: s.value ?? 0,
        setsAgainst: s.value_against ?? 0,
        ptsFor: s.periods_value ?? 0,
        ptsAgainst: s.periods_value_against ?? 0,
      };
    })
    .sort((a, b) => a.position - b.position);
}

/** Grupo y competición de una jornada (para abrir /<idioma>/calendar/…/{roundId} directamente). */
export async function fetchRoundContext(roundId: string, opts?: RequestOptions): Promise<RoundContext> {
  const doc = await get(`/rounds?filter=id:${roundId}&include=group.tournament`, opts);
  const r = doc.data?.[0];
  if (!r) throw new Error('Round not found');
  const rel = relations(doc);
  const g = rel(r, 'group'), t = g && rel(g, 'tournament');
  return { groupId: g?.id || null, tournamentId: t?.id || null };
}

/** Competición de un grupo (para abrir /<idioma>/standings/…/{groupId} directamente). */
export async function fetchGroupContext(groupId: string, opts?: RequestOptions): Promise<GroupContext> {
  const doc = await get(`/groups?filter=id:${groupId}&include=tournament`, opts);
  const g = doc.data?.[0];
  if (!g) throw new Error('Group not found');
  const t = relations(doc)(g, 'tournament');
  return { tournamentId: t?.id || null };
}

export async function fetchMatchesOfRound(roundId: string, opts?: RequestOptions): Promise<Match[]> {
  const doc = await getAll(`/matches?filter=round.id:${roundId}&sort=date&include=${MATCH_INCLUDE}`, opts);
  const rel = relations(doc);
  return doc.data.map((m) => normalizeMatch(m, rel, NORMALIZE)).filter((m) => !m.rest).sort((a, b) => a.start - b.start);
}

export async function fetchMatch(id: string, opts?: RequestOptions): Promise<Match> {
  const doc = await get(`/matches?filter=id:${id}&include=${MATCH_INCLUDE}`, opts);
  if (!doc.data?.length) throw new Error('Match not found');
  return normalizeMatch(doc.data[0], relations(doc), NORMALIZE);
}
