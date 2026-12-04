import type { Match } from '../../api/types';
import { SetsTableRow } from './SetsTableRow';
import { shortPeriod, visiblePeriods } from '../../lib/match';
import { useI18n } from '../../i18n/useI18n';
import { cn } from '../../lib/cn';
import { CELL, CURRENT } from './setsTableCells';

const TH = cn(CELL, 'text-xs font-semibold text-muted uppercase');

/** Tabla set a set; no se muestra hasta que hay puntos */
export function SetsTable({ match }: { match: Match }) {
  const { t } = useI18n();
  const periods = visiblePeriods(match);
  if (!periods.length) return null;
  return (
    <table className="relative w-full border-collapse text-[clamp(13px,1.8vw,17px)] tabular-nums">
      <thead>
        <tr>
          <th className={TH} />
          {periods.map((p) => (
            <th key={p.id} className={cn(TH, match.current?.id === p.id && cn(CURRENT, 'text-live'))}>{shortPeriod(p.name)}</th>
          ))}
          <th className={cn(TH, 'font-extrabold text-accent')}>{t.scoreboard.setsTotal}</th>
        </tr>
      </thead>
      <tbody>
        <SetsTableRow match={match} side="home" periods={periods} />
        <SetsTableRow match={match} side="away" periods={periods} />
      </tbody>
    </table>
  );
}
