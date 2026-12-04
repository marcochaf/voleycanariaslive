import type { Period } from '../../api/types';
import { cn } from '../../lib/cn';

/** Resultado de un set ("25-21"); el set en juego, resaltado */
export function SetTag({ period, current }: { period: Period; current: boolean }) {
  return (
    <span
      className={cn(
        'rounded-full border px-1.75 py-0.5 font-semibold tabular-nums',
        current ? 'border-live/70 bg-live/16 text-white' : 'border-line bg-white/5 text-soft',
      )}
    >
      {period.home ?? 0}-{period.away ?? 0}
    </span>
  );
}
