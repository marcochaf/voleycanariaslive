import type { StandingRow } from '../../api/types';
import { StandingsHeader } from './StandingsHeader';
import { StandingsRow } from './StandingsRow';
import { useFavorites } from '../../hooks/useFavorites';

/** Tabla de clasificación (con scroll horizontal si no cabe) */
export function StandingsTable({ rows }: { rows: StandingRow[] }) {
  const { isFav } = useFavorites();
  return (
    <div className="overflow-x-auto">
      <table className="w-full border-collapse text-sm tabular-nums">
        <StandingsHeader />
        <tbody>
          {rows.map((r, i) => <StandingsRow key={r.id} row={r} fav={isFav(r.id)} leader={i === 0} />)}
        </tbody>
      </table>
    </div>
  );
}
