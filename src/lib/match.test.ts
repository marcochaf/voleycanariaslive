import { describe, expect, it } from 'vitest';
import type { Match, Period } from '../api/types';
import { bigScore, periodCell, shortPeriod, visiblePeriods, winnerOf } from './match';

const period = (id: string, home: number | null, away: number | null, finished = true): Period => ({ id, name: `Set ${id}`, order: +id, finished, home, away });
const match = (over: Partial<Match>): Match => ({
  id: '1', start: 0, time: '18:00', date: '2026-12-05', rest: false, status: 'finished',
  home: { id: 'h', name: 'Local', logo: null }, away: { id: 'a', name: 'Visitante', logo: null },
  setsHome: 3, setsAway: 1, periods: [], played: [], current: null,
  round: '1', roundId: 'r', group: 'G', tournament: 'T', groupId: 'g', tournamentId: 't', facility: null, updatedAt: '',
  ...over,
});

describe('marcador', () => {
  it('ganador solo si ha terminado', () => {
    expect(winnerOf(match({}))).toBe('home');
    expect(winnerOf(match({ setsHome: 1, setsAway: 3 }))).toBe('away');
    expect(winnerOf(match({ status: 'live' }))).toBeNull();
  });
  it('en directo, los números grandes son los del set en juego', () => {
    const cur = period('3', 12, 9, false);
    expect(bigScore(match({ status: 'live', current: cur, setsHome: 1, setsAway: 1 }))).toEqual({ home: 12, away: 9 });
    expect(bigScore(match({}))).toEqual({ home: 3, away: 1 });
  });
  it('la tabla enseña los sets con puntos y el que está en juego', () => {
    const cur = period('3', null, null, false);
    const periods = [period('1', 25, 20), period('2', 0, 0), cur];
    expect(visiblePeriods(match({ periods, current: cur })).map((p) => p.id)).toEqual(['1', '3']);
  });
  it('set ganado y abreviaturas', () => {
    expect(periodCell(period('1', 25, 20), 'home')).toEqual({ value: 25, won: true });
    expect(periodCell(period('1', 25, 20, false), 'home')).toEqual({ value: 25, won: false });
    expect(shortPeriod('Set 4')).toBe('S4');
    expect(shortPeriod('Partido 2')).toBe('P2');
  });
});
