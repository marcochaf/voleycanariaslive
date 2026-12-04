// Lo que se deriva de un partido para pintarlo (sin JSX, para poder probarlo)
import type { Match, Period } from '../api/types';

export type Side = 'home' | 'away';

/** Ganador de un partido terminado, o null */
export function winnerOf(m: Match): Side | null {
  if (m.status !== 'finished') return null;
  return m.setsHome > m.setsAway ? 'home' : m.setsAway > m.setsHome ? 'away' : null;
}

/** En la lista: se enseñan los sets ganados en directo, terminado o pendiente de acta */
export const showsScore = (m: Match) => m.status === 'live' || m.status === 'finished' || m.status === 'pending';

/** Números grandes del marcador: el set en juego si hay directo; si no, los sets ganados */
export function bigScore(m: Match): { home: number; away: number } {
  const cur = m.status === 'live' ? m.current : null;
  return cur ? { home: cur.home ?? 0, away: cur.away ?? 0 } : { home: m.setsHome, away: m.setsAway };
}

/** El marcador enseña números grandes salvo si el partido no se ha jugado */
export const showsBigScore = (m: Match) => m.status !== 'scheduled' && m.status !== 'postponed' && m.status !== 'canceled';

/** Sets que aparecen en la tabla del marcador: los que tienen puntos y el que está en juego */
export const visiblePeriods = (m: Match): Period[] =>
  m.periods.filter((p) => (p.home || 0) + (p.away || 0) > 0 || (m.current && p.id === m.current.id));

/** "Set 1" → "S1", "Partido 2" → "P2" */
export const shortPeriod = (name: string) => name.replace(/^Set\s*/i, 'S').replace(/^Partido\s*/i, 'P');

/** Puntos de un lado en un set, y si lo ganó */
export function periodCell(p: Period, side: Side) {
  const v = p[side] ?? 0;
  const o = p[side === 'home' ? 'away' : 'home'] ?? 0;
  return { value: v, won: p.finished && v > o };
}
