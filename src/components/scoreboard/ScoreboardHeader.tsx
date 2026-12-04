import type { Match } from '../../api/types';
import { StatusBadge } from '../match/StatusBadge';

/** Competición, grupo y jornada, y el estado del partido */
export function ScoreboardHeader({ match }: { match: Match }) {
  return (
    <header className="relative grid justify-items-center gap-1.5 text-center">
      <div className="text-[clamp(14px,2.2vw,20px)] font-bold">{match.tournament}</div>
      <div className="text-[13px] text-muted">{[match.group, match.round].filter(Boolean).join(' · ')}</div>
      <StatusBadge status={match.status} size="lg" />
    </header>
  );
}
