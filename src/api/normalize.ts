// Convierte los recursos JSON:API de Clupik en los objetos que usa la app (types.ts)
import type { Facility, Match, MatchStatus, Period, Team } from './types';
import type { RelFn, Resource } from './jsonapi';
import { todayYMD, zonedToEpoch } from '../lib/dates';

/** Tras la hora de inicio, un partido sin sets ni resultado se da por en juego durante este tiempo */
const LIVE_WINDOW_MS = 4 * 3600 * 1000;

export interface NormalizeContext {
  now?: number;
  today?: string;
  tz?: string;
  /** Región de la federación, para buscar el pabellón en Google Maps */
  region?: string;
}

const valueOf = (results: Resource[], teamId: string | undefined): number | null => {
  const r = results.find((x) => (x.relationships?.team?.data as { id?: string } | undefined)?.id === teamId);
  return r?.attributes.value ?? null;
};

function teamOf(teams: Resource[], id: string): Team {
  const t = teams.find((x) => x.id === id);
  return t ? { id: t.id, name: t.attributes.name, logo: t.meta?.avatar?.large || null } : { id, name: null, logo: null };
}

export function matchStatus(a: Record<string, any>, playedSets: number, start: number, ctx: NormalizeContext = {}): MatchStatus {
  const when: string = a.datetime || a.date;
  const now = ctx.now ?? Date.now();
  // Los partidos sin hora asignada vienen a las 00:00
  const timeUnknown = when.slice(11, 16) === '00:00';
  if (a.canceled) return 'canceled';
  if (a.postponed) return 'postponed';
  if (a.finished) return 'finished';
  if (playedSets) return 'live';
  if (timeUnknown) return when.slice(0, 10) >= (ctx.today ?? todayYMD(ctx.tz)) ? 'scheduled' : 'pending';
  if (now < start) return 'scheduled';
  if (now - start < LIVE_WINDOW_MS) return 'live';
  return 'pending';
}

export function normalizeMatch(m: Resource, rel: RelFn, ctx: NormalizeContext = {}): Match {
  const a = m.attributes;
  const teams = rel.many(m, 'teams');
  const homeId: string = m.meta?.home_team, awayId: string = m.meta?.away_team;

  const periods: Period[] = rel.many(m, 'periods')
    .sort((x, y) => x.attributes.order - y.attributes.order)
    .map((p) => {
      const res = rel.many(p, 'results');
      return { id: p.id, name: p.attributes.name, order: p.attributes.order, finished: !!p.attributes.finished, home: valueOf(res, homeId), away: valueOf(res, awayId) };
    });
  const played = periods.filter((p) => (p.home || 0) + (p.away || 0) > 0);

  const matchRes = rel.many(m, 'results').filter((r) => !r.relationships?.period?.data);
  let setsHome = valueOf(matchRes, homeId), setsAway = valueOf(matchRes, awayId);
  // Durante el directo el total puede ir por detrás: lo recalculamos con los sets cerrados
  const cHome = played.filter((p) => p.finished && (p.home ?? 0) > (p.away ?? 0)).length;
  const cAway = played.filter((p) => p.finished && (p.away ?? 0) > (p.home ?? 0)).length;
  if (!a.finished || setsHome == null) { setsHome = Math.max(setsHome || 0, cHome); setsAway = Math.max(setsAway || 0, cAway); }

  const when: string = a.datetime || a.date;
  const start = zonedToEpoch(when, ctx.tz);
  const timeUnknown = when.slice(11, 16) === '00:00';
  const status = matchStatus(a, played.length, start, ctx);
  const current = status === 'live'
    ? periods.find((p) => !p.finished && (p.home || 0) + (p.away || 0) > 0) || periods.find((p) => !p.finished) || null
    : null;

  const round = rel(m, 'round');
  const group = round && rel(round, 'group');
  const tournament = group && rel(group, 'tournament');

  return {
    id: m.id,
    start,
    time: timeUnknown ? '' : when.slice(11, 16),
    date: when.slice(0, 10),
    rest: !!a.rest,
    status,
    home: teamOf(teams, homeId),
    away: teamOf(teams, awayId),
    setsHome: setsHome ?? 0,
    setsAway: setsAway ?? 0,
    periods,
    played,
    current,
    round: round?.attributes.name || '',
    roundId: round?.id || null,
    group: group?.attributes.name || '',
    tournament: tournament?.attributes.name || '',
    groupId: group?.id || null,
    tournamentId: tournament?.id || null,
    facility: normalizeFacility(rel(m, 'facility'), ctx.region),
    updatedAt: a.updated_at,
  };
}

export function normalizeFacility(f: Resource | null, region = ''): Facility | null {
  const a = f?.attributes;
  const name = a?.name?.trim();
  if (!a || !name) return null;
  const address = [a.address, a.postal_code].filter(Boolean).join(', ');
  const place = [a.city, a.province && a.province !== a.city ? a.province : null].filter(Boolean).join(', ');
  const hasGeo = a.latitude && a.longitude;
  const q = hasGeo ? `${a.latitude},${a.longitude}` : [name, a.address, a.city, a.province || region].filter(Boolean).join(', ');
  return {
    name,
    address,
    place,
    short: [name, a.city].filter(Boolean).join(' · '),
    mapsUrl: `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(q)}`,
  };
}
