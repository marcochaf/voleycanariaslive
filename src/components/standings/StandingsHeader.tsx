import { COLUMNS, CELL } from './columns';
import { useI18n } from '../../i18n/useI18n';
import { cn } from '../../lib/cn';

const TH = cn(CELL, 'text-[11px] font-semibold text-muted uppercase');

/** Cabecera de la tabla de clasificación (abreviaturas con su significado en el tooltip) */
export function StandingsHeader() {
  const { t } = useI18n();
  return (
    <thead>
      <tr>
        <th className={cn(TH, 'w-7')}>{t.standings.pos}</th>
        <th className={cn(TH, 'w-full max-w-0 text-left')}>{t.standings.team}</th>
        {COLUMNS.map(({ key, narrowHidden, strong }) => {
          const [abbr, title] = t.standings.cols[key];
          return <th key={key} title={title} className={cn(TH, narrowHidden && 'max-xs:hidden', strong && 'font-extrabold text-ink')}>{abbr}</th>;
        })}
      </tr>
    </thead>
  );
}
