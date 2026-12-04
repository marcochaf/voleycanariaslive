import { fmtDayLong } from '../../i18n/format';
import { useI18n } from '../../i18n/useI18n';

/** Título de cada día dentro de una jornada */
export function DayHeader({ date, first }: { date: string; first: boolean }) {
  const { lang } = useI18n();
  return (
    <h3 className={`col-span-full mx-0.5 mb-0 text-[13px] font-bold tracking-[.8px] text-muted uppercase ${first ? 'mt-0' : 'mt-3'}`}>
      {fmtDayLong(date, lang)}
    </h3>
  );
}
