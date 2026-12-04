import { describe, expect, it } from 'vitest';
import type { Match } from './types';
import { LIST_REFRESH_MS, LIVE_REFRESH_MS, matchesRefreshMs, matchRefreshMs } from './queries';

const m = (status: Match['status'], extra: Partial<Match> = {}) => ({ status, date: '2026-12-05', start: 0, ...extra }) as Match;

describe('frecuencia de refresco', () => {
  it('marcador', () => {
    expect(matchRefreshMs(m('live'), false)).toBe(LIVE_REFRESH_MS);
    expect(matchRefreshMs(m('finished'), false)).toBe(false);
    expect(matchRefreshMs(m('pending'), false)).toBe(60_000);
    expect(matchRefreshMs(m('scheduled', { start: 1000 + 20_000 }), false, 1000)).toBe(20_000);
    expect(matchRefreshMs(m('scheduled', { start: 1000 + 3600_000 }), false, 1000)).toBe(60_000);
    expect(matchRefreshMs(m('scheduled', { start: 0 }), false, 1000)).toBe(LIVE_REFRESH_MS);
    expect(matchRefreshMs(undefined, true)).toBe(false);
    expect(matchRefreshMs(m('live'), true)).toBe(LIVE_REFRESH_MS * 2);
  });
  it('lista de la jornada: solo con partidos en juego o de hoy', () => {
    expect(matchesRefreshMs([m('finished')], false, '2026-12-05')).toBe(false);
    expect(matchesRefreshMs([m('live')], false, '2026-12-05')).toBe(LIST_REFRESH_MS);
    expect(matchesRefreshMs([m('scheduled')], false, '2026-12-05')).toBe(LIST_REFRESH_MS);
    expect(matchesRefreshMs([m('scheduled')], false, '2026-12-04')).toBe(false);
    expect(matchesRefreshMs(undefined, true)).toBe(LIST_REFRESH_MS);
  });
});
