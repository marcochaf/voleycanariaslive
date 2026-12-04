import type { Round } from '../../api/types';
import { isRoundComplete, isRoundToday } from '../../lib/rounds';
import { useI18n } from '../../i18n/useI18n';

interface Props {
  rounds: Round[];
  value: string;
  onChange: (id: string) => void;
}

/** Desplegable de jornada: la del día, marcada con «· hoy»; las terminadas, con ✓ */
export function RoundSelect({ rounds, value, onChange }: Props) {
  const { t } = useI18n();
  return (
    <select
      aria-label={t.round.label}
      value={value}
      onChange={(e) => onChange(e.target.value)}
      className="max-w-[70vw] cursor-pointer appearance-none rounded-lg border-0 bg-transparent px-2 py-1 text-center text-xl font-extrabold text-ink [text-align-last:center]"
    >
      {rounds.map((r) => (
        <option key={r.id} value={r.id} className="bg-bg2 text-[15px] font-medium">
          {r.name}{isRoundToday(r) ? t.round.today : isRoundComplete(r) ? ' ✓' : ''}
        </option>
      ))}
    </select>
  );
}
