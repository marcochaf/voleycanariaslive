import type { MatchStatus } from '../../api/types';
import { Badge } from '../ui/Badge';
import { LiveDot } from '../ui/LiveDot';
import { useI18n } from '../../i18n/useI18n';

const COLORS: Partial<Record<MatchStatus, string>> = {
  live: 'bg-live text-white border-transparent',
  finished: 'text-ok',
  postponed: 'text-warn',
  canceled: 'text-warn',
};

/** Estado del partido: En directo, Finalizado… */
export function StatusBadge({ status, size }: { status: MatchStatus; size?: 'md' | 'lg' }) {
  const { t } = useI18n();
  return (
    <Badge size={size} className={COLORS[status]}>
      {status === 'live' && <LiveDot />}
      {t.status[status]}
    </Badge>
  );
}
