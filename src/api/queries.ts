// Hooks de datos (TanStack Query). Aquí se decide cuánto se reutiliza cada dato y cada cuánto se refresca.
// Los refrescos automáticos se pausan con la pestaña oculta y se reanudan al volver (refetchOnWindowFocus).
// Los TTL de la caché compartida del Worker están en worker/routes/api-proxy.js.
import { useQuery } from '@tanstack/react-query';
import {
  fetchCategories, fetchGroupContext, fetchGroups, fetchMatch, fetchMatchesOfRound, fetchRoundContext, fetchRounds, fetchStandings,
} from './leverade';
import type { Match } from './types';
import { todayYMD } from '../lib/dates';

const HOUR = 3600_000;
export const LIST_REFRESH_MS = 30_000;
export const LIVE_REFRESH_MS = 5_000;

export const useCategories = () =>
  useQuery({ queryKey: ['categories'], queryFn: ({ signal }) => fetchCategories({ signal }), staleTime: HOUR });

export const useGroups = (tournamentId: string | null) =>
  useQuery({
    queryKey: ['groups', tournamentId],
    queryFn: ({ signal }) => fetchGroups(tournamentId!, { signal }),
    enabled: !!tournamentId,
    staleTime: HOUR,
  });

export const useRounds = (groupId: string | null) =>
  useQuery({
    queryKey: ['rounds', groupId],
    queryFn: ({ signal }) => fetchRounds(groupId!, { signal }),
    enabled: !!groupId,
    staleTime: HOUR,
  });

export const useRoundContext = (roundId: string | null) =>
  useQuery({
    queryKey: ['round-context', roundId],
    queryFn: ({ signal }) => fetchRoundContext(roundId!, { signal }),
    enabled: !!roundId,
    staleTime: Infinity,
    retry: false,
  });

export const useGroupContext = (groupId: string | null) =>
  useQuery({
    queryKey: ['group-context', groupId],
    queryFn: ({ signal }) => fetchGroupContext(groupId!, { signal }),
    enabled: !!groupId,
    staleTime: Infinity,
    retry: false,
  });

export const useStandings = (groupId: string | null, enabled = true) =>
  useQuery({
    queryKey: ['standings', groupId],
    queryFn: ({ signal }) => fetchStandings(groupId!, { signal }),
    enabled: enabled && !!groupId,
    staleTime: 60_000,
  });

/** En la jornada del día se refresca para ver los marcadores avanzar; si falla, se reintenta igual */
export function matchesRefreshMs(matches: Match[] | undefined, failed: boolean, today = todayYMD()): number | false {
  if (failed) return LIST_REFRESH_MS;
  return matches?.some((m) => m.status === 'live' || (m.status === 'scheduled' && m.date === today)) ? LIST_REFRESH_MS : false;
}

export const useMatchesOfRound = (roundId: string | null, enabled = true) =>
  useQuery({
    queryKey: ['matches', roundId],
    queryFn: ({ signal }) => fetchMatchesOfRound(roundId!, { signal }),
    enabled: enabled && !!roundId,
    refetchInterval: (q) => matchesRefreshMs(q.state.data, q.state.status === 'error'),
  });

/** Marcador: cada 5 s en directo; antes de empezar, a la hora de inicio (máx. 1 min); pendiente de acta, cada minuto */
export function matchRefreshMs(m: Match | undefined, failed: boolean, now = Date.now()): number | false {
  if (failed) return m ? LIVE_REFRESH_MS * 2 : false;
  if (!m) return false;
  if (m.status === 'live') return LIVE_REFRESH_MS;
  if (m.status === 'scheduled') return Math.min(Math.max(m.start - now, LIVE_REFRESH_MS), 60_000);
  if (m.status === 'pending') return 60_000;
  return false;
}

export const useMatch = (id: string) =>
  useQuery({
    queryKey: ['match', id],
    queryFn: ({ signal }) => fetchMatch(id, { signal }),
    refetchInterval: (q) => matchRefreshMs(q.state.data, q.state.status === 'error'),
  });
