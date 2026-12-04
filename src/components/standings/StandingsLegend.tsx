import { useI18n } from '../../i18n/useI18n';

/** Leyenda de las abreviaturas bajo la tabla */
export function StandingsLegend() {
  const { t } = useI18n();
  return (
    <p className="mx-2.5 mt-2.5 mb-0 text-[11px] text-muted">
      {t.standings.legend}
      <span className="max-xs:hidden">{t.standings.legendPoints}</span>
    </p>
  );
}
