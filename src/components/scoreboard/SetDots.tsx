import { useI18n } from '../../i18n/useI18n';

/** Sets ganados en directo: un punto por set y el número */
export function SetDots({ count }: { count: number }) {
  const { t } = useI18n();
  return (
    <div className="flex items-center gap-1.25 text-[13px] text-muted" aria-label={t.scoreboard.setsWon}>
      {Array.from({ length: Math.max(0, Math.min(count, 5)) }, (_, i) => (
        <i key={i} className="inline-block size-2.5 rounded-full bg-accent shadow-[0_0_8px_rgba(255,204,0,.6)]" />
      ))}
      <span className="ml-1 font-bold text-ink">{count}</span>
    </div>
  );
}
