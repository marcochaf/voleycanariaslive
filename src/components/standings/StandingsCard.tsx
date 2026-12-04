import type { Group, StandingRow } from '../../api/types';
import { Card } from '../ui/Card';
import { StandingsTable } from './StandingsTable';
import { StandingsLegend } from './StandingsLegend';

/** Clasificación de un grupo: título, tabla y leyenda */
export function StandingsCard({ group, rows }: { group: Group | null; rows: StandingRow[] }) {
  return (
    <Card className="px-1.5 pt-3.5 pb-2.5">
      {group && (
        <h2 className="mx-2.5 mt-0 mb-2.5 text-base font-bold">
          {group.name}
          {group.phase && <small className="ml-1.5 text-xs font-medium tracking-[.5px] text-muted uppercase">{group.phase}</small>}
        </h2>
      )}
      <StandingsTable rows={rows} />
      <StandingsLegend />
    </Card>
  );
}
