import type { StandingRow } from '../../api/types';
import { FavButton } from '../team/FavButton';
import { TeamLogo } from '../team/TeamLogo';
import { cn } from '../../lib/cn';

/** Celda del equipo: favorito, escudo y nombre */
export function StandingsTeamCell({ row, fav, className }: { row: StandingRow; fav: boolean; className?: string }) {
  return (
    <td className={cn(className, 'w-full max-w-0 text-left')}>
      <span className="flex min-w-0 items-center gap-2">
        <FavButton teamId={row.id} teamName={row.name} />
        <TeamLogo team={row} size="xs" />
        <span className={cn('truncate', fav && 'font-bold text-white')}>{row.name}</span>
      </span>
    </td>
  );
}
