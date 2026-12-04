import type { Match } from '../../api/types';
import { StatusBadge } from '../match/StatusBadge';
import { useI18n } from '../../i18n/useI18n';

/** Hora y estado del partido */
export function MatchMeta({ match }: { match: Match }) {
  const { t } = useI18n();
  return (
    <div className="mb-2 flex items-center justify-between">
      <span className="font-bold text-accent tabular-nums">
        {match.time || <span className="text-[13px] font-semibold text-muted">{t.tbd}</span>}
      </span>
      <StatusBadge status={match.status} />
    </div>
  );
}
