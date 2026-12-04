import type { Team } from '../../api/types';
import { TeamLogo } from '../team/TeamLogo';
import { SetDots } from './SetDots';
import { useTeamName } from '../../hooks/useTeamName';
import { cn } from '../../lib/cn';

interface Props {
  team: Team;
  side: 'home' | 'away';
  winner: boolean;
  /** Sets ganados, solo en directo */
  liveSets: number | null;
}

/** Escudo y nombre de un equipo en el marcador */
export function ScoreboardTeam({ team, side, winner, liveSets }: Props) {
  const teamName = useTeamName();
  return (
    <div className={cn('grid min-w-0 justify-items-center gap-2.5 text-center portrait-sm:gap-2', side === 'home' ? 'portrait-sm:[grid-area:home]' : 'portrait-sm:[grid-area:away]')}>
      <TeamLogo team={team} size="xl" />
      <div className={cn('text-[clamp(13px,2.4vw,24px)] leading-tight font-bold wrap-break-word hyphens-auto portrait-sm:text-[clamp(15px,4.4vw,20px)]', winner && 'text-accent')}>
        {teamName(team.name)}
      </div>
      {liveSets != null && <SetDots count={liveSets} />}
    </div>
  );
}
