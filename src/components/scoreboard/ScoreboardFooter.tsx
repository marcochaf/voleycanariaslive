import type { Match } from '../../api/types';
import { VenueLink } from './VenueLink';
import { ClupikCredit } from '../layout/ClupikCredit';
import { fmtDayLong } from '../../i18n/format';
import { useI18n } from '../../i18n/useI18n';
import { cn } from '../../lib/cn';

/** Pie del marcador: día, hora y pabellón (si ya se jugó o se está jugando) y la fuente de los datos */
export function ScoreboardFooter({ match }: { match: Match }) {
  const { t, lang } = useI18n();
  const scheduled = match.status === 'scheduled';
  return (
    <footer className={cn('relative flex flex-col items-center gap-1 text-center text-[13px] text-muted', scheduled ? 'mt-0' : 'mt-5')}>
      {!scheduled && (
        <>
          <span>📅 {fmtDayLong(match.date, lang)} · {match.time || t.tbd}</span>
          {match.facility && <VenueLink facility={match.facility} />}
        </>
      )}
      <ClupikCredit campaign="scoreboard" className="text-xs opacity-80 [&_a]:text-accent2" />
    </footer>
  );
}
