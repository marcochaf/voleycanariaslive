import { describe, expect, it } from 'vitest';
import type { Category, Group, Round } from '../api/types';
import { homeView, resolveCategory, resolveGroup, resolveRound, resolveTournament } from './selection';

const cats: Category[] = [
  { id: 'c1', name: 'Sénior', order: 1, tournaments: [{ id: 't1', name: 'Liga A', gender: 'f', order: 1 }, { id: 't2', name: 'Liga B', gender: 'm', order: 2 }] },
  { id: 'c2', name: 'Juvenil', order: 2, tournaments: [{ id: 't3', name: 'Liga J', gender: 'f', order: 1 }] },
];
const groups: Group[] = [{ id: 'g1', name: 'Grupo 1', phase: null, kind: 'league' }, { id: 'g2', name: 'Grupo 2', phase: null, kind: 'league' }];
const rounds: Round[] = [
  { id: 'r1', name: '1', order: 1, from: '2026-11-28', to: '2026-11-29', total: 4, finished: 4 },
  { id: 'r2', name: '2', order: 2, from: '2026-12-05', to: '2026-12-06', total: 4, finished: 0 },
];

describe('resolución de la selección', () => {
  it('la categoría elegida manda; sin ella, la de la competición de la URL', () => {
    expect(resolveCategory(cats, { catId: 'c2', tournamentId: 't1', tab: 'matches' })?.id).toBe('c2');
    expect(resolveCategory(cats, { tournamentId: 't1', tab: 'matches' })?.id).toBe('c1');
    expect(resolveCategory(cats, { catId: '', tab: 'matches' })).toBeNull();
  });
  it('si solo hay una opción, se elige sola', () => {
    expect(resolveTournament(cats[1], { tab: 'matches' })?.id).toBe('t3');
    expect(resolveTournament(cats[0], { tab: 'matches' })).toBeNull();
    expect(resolveGroup([groups[0]], { tab: 'matches' })?.id).toBe('g1');
    expect(resolveGroup(groups, { groupId: 'zz', tab: 'matches' })).toBeNull();
  });
  it('jornada: la elegida o la del día/próxima', () => {
    expect(resolveRound(rounds, { roundId: 'r1', tab: 'matches' }, '2026-12-04')?.id).toBe('r1');
    expect(resolveRound(rounds, { tab: 'matches' }, '2026-12-04')?.id).toBe('r2');
    expect(resolveRound(rounds, { tab: 'matches' }, '2026-11-29')?.id).toBe('r1');
    expect(resolveRound(rounds, { tab: 'matches' }, '2027-01-01')?.id).toBe('r2');
  });
});

describe('homeView', () => {
  const t = cats[0].tournaments[0];
  it('URL y título de la jornada o la clasificación', () => {
    expect(homeView('es', 'Site', 'matches', t, groups[0], rounds[1])).toMatchObject({ path: '/es/calendar/liga-a/grupo-1/r2', view: 'calendar' });
    expect(homeView('en', 'Site', 'standings', t, groups[0], rounds[1])).toMatchObject({ path: '/en/standings/liga-a/grupo-1/g1', title: 'Standings Liga A · Grupo 1 | Site' });
    expect(homeView('es', 'Site', 'matches', t, null, null)).toMatchObject({ path: '/es', title: 'Site', view: null });
  });
});
