import { useI18n } from '../../i18n/useI18n';

/** «Datos de Clupik», con enlace de referencia */
export function ClupikCredit({ campaign, className }: { campaign: 'scoreboard' | 'credits'; className?: string }) {
  const { t } = useI18n();
  return (
    <span className={className}>
      {t.footer.dataBy}{' '}
      <a
        href={`https://clupik.com/?utm_source=voleycanariaslive&utm_medium=referral&utm_campaign=${campaign}`}
        target="_blank"
        rel="noopener"
        className="underline hover:text-ink"
      >
        Clupik
      </a>
    </span>
  );
}
