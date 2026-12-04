import type { Team } from '../../api/types';
import { TeamLogo } from '../team/TeamLogo';
import { useTeamName } from '../../hooks/useTeamName';
import { cn } from '../../lib/cn';

interface Props {
  team: Team;
  winner: boolean;
  fav: boolean;
  /** Sets ganados, o null si no se enseñan */
  sets: number | null;
}

/** Fila de un equipo en la tarjeta: escudo, nombre y sets */
export function MatchTeamRow({ team, winner, fav, sets }: Props) {
  const teamName = useTeamName();
  const strong = winner || fav;
  return (
    <div className="flex items-center gap-2.5 py-1">
      <TeamLogo team={team} size="sm" />
      <span className={cn('min-w-0 flex-1 truncate', strong ? 'font-bold text-white' : 'text-soft')}>
        {fav && <span className="text-accent">★ </span>}
        {teamName(team.name)}
      </span>
      <b className={cn('min-w-6 text-right text-[22px] tabular-nums', winner ? 'font-bold text-white' : 'font-normal text-soft')}>
        {sets ?? ''}
      </b>
    </div>
  );
}
