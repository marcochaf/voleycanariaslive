// Datos ya normalizados que usa la app (la API de Clupik es JSON:API; ver normalize.ts)

export type MatchStatus = 'scheduled' | 'live' | 'finished' | 'pending' | 'postponed' | 'canceled';

export interface Team {
  id: string;
  /** null si el equipo aún no se conoce (se muestra «Por determinar») */
  name: string | null;
  logo: string | null;
}

export interface Facility {
  name: string;
  address: string;
  place: string;
  short: string;
  mapsUrl: string;
}

export interface Period {
  id: string;
  name: string;
  order: number;
  finished: boolean;
  home: number | null;
  away: number | null;
}

export interface Match {
  id: string;
  /** Inicio en epoch ms */
  start: number;
  /** "HH:mm", o "" si no tiene hora asignada */
  time: string;
  /** "YYYY-MM-DD" */
  date: string;
  rest: boolean;
  status: MatchStatus;
  home: Team;
  away: Team;
  setsHome: number;
  setsAway: number;
  periods: Period[];
  played: Period[];
  current: Period | null;
  round: string;
  roundId: string | null;
  group: string;
  tournament: string;
  groupId: string | null;
  tournamentId: string | null;
  facility: Facility | null;
  updatedAt: string;
}

export interface Tournament {
  id: string;
  name: string;
  gender: string;
  order: number;
}

export interface Category {
  id: string;
  /** null para la categoría «Otras» */
  name: string | null;
  order: number;
  tournaments: Tournament[];
}

export interface Group {
  id: string;
  name: string;
  phase: string | null;
  kind: 'league' | 'tournament';
}

export interface Round {
  id: string;
  name: string;
  order: number;
  from: string | null;
  to: string | null;
  total: number;
  finished: number;
}

export interface StandingRow {
  id: string;
  position: number;
  name: string;
  logo: string | null;
  points: number;
  played: number;
  won: number;
  lost: number;
  setsFor: number;
  setsAgainst: number;
  ptsFor: number;
  ptsAgainst: number;
}

export interface RoundContext {
  groupId: string | null;
  tournamentId: string | null;
}

export interface GroupContext {
  tournamentId: string | null;
}

export interface RequestOptions {
  signal?: AbortSignal;
}
