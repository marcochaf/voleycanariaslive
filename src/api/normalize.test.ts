import { describe, expect, it } from 'vitest';
import { relations, type Resource } from './jsonapi';
import { matchStatus, normalizeMatch } from './normalize';

const TZ = 'Atlantic/Canary';

describe('matchStatus', () => {
  const start = Date.parse('2026-12-05T18:00:00Z');
  const ctx = { now: start, today: '2026-12-05', tz: TZ };
  it('según los datos de la API y la hora', () => {
    expect(matchStatus({ canceled: true, datetime: '2026-12-05 18:00:00' }, 0, start, ctx)).toBe('canceled');
    expect(matchStatus({ finished: true, datetime: '2026-12-05 18:00:00' }, 3, start, ctx)).toBe('finished');
    expect(matchStatus({ datetime: '2026-12-05 18:00:00' }, 1, start, ctx)).toBe('live');
    expect(matchStatus({ datetime: '2026-12-05 18:00:00' }, 0, start, { ...ctx, now: start - 1 })).toBe('scheduled');
    expect(matchStatus({ datetime: '2026-12-05 18:00:00' }, 0, start, { ...ctx, now: start + 3600_000 })).toBe('live');
    expect(matchStatus({ datetime: '2026-12-05 18:00:00' }, 0, start, { ...ctx, now: start + 5 * 3600_000 })).toBe('pending');
  });
  it('sin hora (00:00): programado hasta ese día, después pendiente de acta', () => {
    expect(matchStatus({ datetime: '2026-12-05 00:00:00' }, 0, 0, ctx)).toBe('scheduled');
    expect(matchStatus({ datetime: '2026-12-04 00:00:00' }, 0, 0, ctx)).toBe('pending');
  });
});

describe('normalizeMatch', () => {
  const res = (type: string, id: string, attributes: Record<string, unknown>, relationships: Resource['relationships'] = {}, meta?: Record<string, unknown>): Resource =>
    ({ type, id, attributes, relationships, meta });
  const result = (id: string, team: string, value: number, period?: string) =>
    res('result', id, { value }, { team: { data: { type: 'team', id: team } }, ...(period ? { period: { data: { type: 'period', id: period } } } : {}) });

  const m = res('match', '1', { datetime: '2026-12-05 18:00:00', finished: false }, {
    teams: { data: [{ type: 'team', id: 'h' }, { type: 'team', id: 'a' }] },
    periods: { data: [{ type: 'period', id: 'p1' }, { type: 'period', id: 'p2' }] },
    results: { data: [{ type: 'result', id: 'rh' }, { type: 'result', id: 'ra' }] },
  }, { home_team: 'h', away_team: 'a' });
  const included = [
    res('team', 'h', { name: 'Local' }, {}, { avatar: { large: 'h.png' } }),
    res('team', 'a', { name: 'Visitante' }),
    res('period', 'p1', { name: 'Set 1', order: 1, finished: true }, { results: { data: [{ type: 'result', id: 'p1h' }, { type: 'result', id: 'p1a' }] } }),
    res('period', 'p2', { name: 'Set 2', order: 2, finished: false }, { results: { data: [{ type: 'result', id: 'p2h' }, { type: 'result', id: 'p2a' }] } }),
    result('p1h', 'h', 25, 'p1'), result('p1a', 'a', 20, 'p1'),
    result('p2h', 'h', 10, 'p2'), result('p2a', 'a', 12, 'p2'),
    // El total del partido va por detrás durante el directo
    result('rh', 'h', 0), result('ra', 'a', 0),
  ];

  it('partido en directo: set en juego y sets ganados recalculados', () => {
    const out = normalizeMatch(m, relations({ included }), { tz: TZ, now: Date.parse('2026-12-05T18:30:00Z'), today: '2026-12-05' });
    expect(out.status).toBe('live');
    expect(out.current?.id).toBe('p2');
    expect([out.setsHome, out.setsAway]).toEqual([1, 0]);
    expect(out.home).toEqual({ id: 'h', name: 'Local', logo: 'h.png' });
    expect(out.time).toBe('18:00');
  });
  it('equipo desconocido: nombre null (la app enseña «Por determinar»)', () => {
    const out = normalizeMatch({ ...m, meta: { home_team: 'h', away_team: 'zz' } }, relations({ included }), { tz: TZ });
    expect(out.away).toEqual({ id: 'zz', name: null, logo: null });
  });
});
