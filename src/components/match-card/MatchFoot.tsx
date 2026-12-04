import type { Match } from '../../api/types';
import { SetLine } from './SetLine';

/** Pie de la tarjeta: pabellón y sets */
export function MatchFoot({ match }: { match: Match }) {
  return (
    <div className="mt-2 flex items-center justify-between gap-2 text-xs text-muted">
      <span className="min-w-0 flex-auto truncate">{match.facility ? `📍 ${match.facility.short}` : ''}</span>
      <SetLine match={match} />
    </div>
  );
}
