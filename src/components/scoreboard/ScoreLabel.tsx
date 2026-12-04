import type { Match } from '../../api/types';
import { fmtDayLong } from '../../i18n/format';
import { useI18n } from '../../i18n/useI18n';
import { cn } from '../../lib/cn';

/** Texto bajo los números: set en juego, «Resultado final», día del partido o su estado */
export function ScoreLabel({ match }: { match: Match }) {
  const { t, lang } = useI18n();
  const live = match.status === 'live' && match.current;
  const text = live
    ? match.current!.name
    : match.status === 'finished'
      ? t.scoreboard.finalResult
      : match.status === 'scheduled'
        ? (match.time ? fmtDayLong(match.date, lang) : t.tbd)
        : t.status[match.status];
  return (
    <div
      className={cn(
        'mt-2 text-[clamp(11px,1.6vw,15px)] font-semibold tracking-[1px] uppercase portrait-sm:mt-0 portrait-sm:text-center portrait-sm:[grid-area:label]',
        match.status === 'live' ? 'text-live' : 'text-muted',
      )}
    >
      {text}
    </div>
  );
}
