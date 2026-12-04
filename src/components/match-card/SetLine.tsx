import type { Match } from '../../api/types';
import { SetTag } from './SetTag';
import { useI18n } from '../../i18n/useI18n';

/** Sets jugados como etiquetas; si no caben en una línea, bajan a la siguiente */
export function SetLine({ match }: { match: Match }) {
  const { t } = useI18n();
  if (!match.played.length) return null;
  return (
    <span className="flex flex-initial flex-wrap justify-end gap-1" aria-label={t.match.setsAria}>
      {match.played.map((p) => (
        <SetTag key={p.id} period={p} current={match.status === 'live' && !p.finished} />
      ))}
    </span>
  );
}
