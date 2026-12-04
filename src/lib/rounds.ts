// Jornadas: cuál mostrar por defecto y cómo marcarlas en el selector
import type { Round } from '../api/types';
import { todayYMD } from './dates';

/** Jornada por defecto: la de hoy; si no, la próxima; si no, la última disputada. */
export function pickDefaultRound(rounds: Round[], today = todayYMD()): Round | null {
  const dated = rounds.filter((r) => r.from);
  return (
    dated.find((r) => r.from! <= today && today <= r.to!) ||
    dated.find((r) => r.from! > today) ||
    dated[dated.length - 1] ||
    rounds[0] ||
    null
  );
}

export const isRoundToday = (r: Round, today = todayYMD()) => !!r.from && r.from <= today && today <= r.to!;
export const isRoundComplete = (r: Round) => r.total > 0 && r.finished === r.total;
