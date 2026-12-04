import type { Match } from '../../api/types';
import { fmtDay } from '../../i18n/format';
import { useI18n } from '../../i18n/useI18n';
import { cn } from '../../lib/cn';

/** Partido por jugar: la hora en grande (o el día, más pequeño, si aún no tiene hora) */
export function ScheduledTime({ match }: { match: Match }) {
  const { lang } = useI18n();
  return (
    <div
      className={cn(
        'font-extrabold text-accent tabular-nums portrait-sm:col-span-full portrait-sm:row-start-2 portrait-sm:text-center',
        match.time ? 'text-[clamp(44px,12vw,120px)] portrait-sm:text-[clamp(44px,16vw,80px)]' : 'text-[clamp(24px,5vw,44px)] capitalize',
      )}
    >
      {match.time || fmtDay(match.date, lang)}
    </div>
  );
}
