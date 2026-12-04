import type { Match, Period } from '../../api/types';
import { periodCell, type Side } from '../../lib/match';
import { useTeamName } from '../../hooks/useTeamName';
import { cn } from '../../lib/cn';
import { CELL, CURRENT } from './setsTableCells';

interface Props {
  match: Match;
  side: Side;
  periods: Period[];
}

/** Fila de un equipo: puntos de cada set (los ganados, resaltados) y sets totales */
export function SetsTableRow({ match, side, periods }: Props) {
  const teamName = useTeamName();
  const team = match[side];
  const cur = match.current;
  return (
    <tr className="group">
      <td className={cn(CELL, 'w-2/5 max-w-0 truncate text-left text-soft')}>{teamName(team.name)}</td>
      {periods.map((p) => {
        const { value, won } = periodCell(p, side);
        return <td key={p.id} className={cn(CELL, cur?.id === p.id && CURRENT, won && 'font-extrabold text-white')}>{value}</td>;
      })}
      <td className={cn(CELL, 'font-extrabold text-accent')}>{side === 'home' ? match.setsHome : match.setsAway}</td>
    </tr>
  );
}
