import type { Round } from '../../api/types';
import { IconButton } from '../ui/IconButton';
import { RoundSelect } from './RoundSelect';
import { RoundDates } from './RoundDates';
import { useI18n } from '../../i18n/useI18n';

interface Props {
  rounds: Round[];
  current: Round | null;
  onChange: (id: string) => void;
}

/** ‹ Jornada N › con sus fechas */
export function RoundNav({ rounds, current, onChange }: Props) {
  const { t } = useI18n();
  const i = current ? rounds.findIndex((r) => r.id === current.id) : -1;
  const step = (d: number) => { const r = rounds[i + d]; if (r) onChange(r.id); };
  return (
    <nav className="mt-4 mb-2 flex items-center justify-center gap-3">
      <IconButton label={t.round.prev} disabled={i <= 0} onClick={() => step(-1)}>‹</IconButton>
      <div className="grid min-w-0 justify-items-center gap-0.5">
        <RoundSelect rounds={rounds} value={current?.id ?? ''} onChange={onChange} />
        <RoundDates round={current} />
      </div>
      <IconButton label={t.round.next} disabled={i < 0 || i >= rounds.length - 1} onClick={() => step(1)}>›</IconButton>
    </nav>
  );
}
