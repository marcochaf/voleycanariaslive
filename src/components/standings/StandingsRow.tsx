import type { StandingRow } from '../../api/types';
import { StandingsTeamCell } from './StandingsTeamCell';
import { COLUMNS, CELL } from './columns';
import { cn } from '../../lib/cn';

interface Props {
  row: StandingRow;
  fav: boolean;
  /** Primer clasificado: posición resaltada */
  leader: boolean;
}

/** Fila de un equipo en la clasificación; los favoritos, resaltados */
export function StandingsRow({ row, fav, leader }: Props) {
  const td = cn(CELL, 'group-last:border-b-0', fav && 'bg-accent/20');
  return (
    <tr className="group">
      <td className={cn(td, 'w-7 font-bold', leader ? 'text-accent' : 'text-muted', fav && 'shadow-[inset_3px_0_var(--accent)]')}>{row.position}</td>
      <StandingsTeamCell row={row} fav={fav} className={td} />
      {COLUMNS.map(({ key, narrowHidden, strong }) => (
        <td key={key} className={cn(td, narrowHidden && 'max-xs:hidden', strong && 'font-extrabold text-ink')}>{row[key]}</td>
      ))}
    </tr>
  );
}
