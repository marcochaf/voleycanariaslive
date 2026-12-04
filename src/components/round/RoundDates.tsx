import type { Round } from '../../api/types';
import { fmtRange } from '../../i18n/format';
import { useI18n } from '../../i18n/useI18n';

/** Fechas de la jornada bajo su nombre ("sáb, 6 dic – dom, 7 dic") */
export function RoundDates({ round }: { round: Round | null }) {
  const { t, lang } = useI18n();
  return <small className="text-[13px] text-muted capitalize">{round ? fmtRange(round.from, round.to, lang, t.round.noDate) : ''}</small>;
}
