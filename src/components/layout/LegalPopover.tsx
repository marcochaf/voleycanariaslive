import { FED } from '../../lib/federation';
import { Button } from '../ui/Button';
import { useI18n } from '../../i18n/useI18n';

export const LEGAL_ID = 'legal';

/** Aviso legal. popover: el navegador lo abre, lo cierra al tocar fuera o con Esc, sin JavaScript */
export function LegalPopover() {
  const { t } = useI18n();
  return (
    <div
      id={LEGAL_ID}
      popover="auto"
      role="dialog"
      aria-labelledby="legal-title"
      className="m-auto w-[min(520px,calc(100%-32px))] rounded-card border border-line bg-linear-to-b from-card2 to-card p-5 text-sm leading-[1.55] text-ink shadow-[0_20px_60px_-10px_rgba(0,0,0,.7)] backdrop:bg-[rgba(3,7,18,.7)] backdrop:backdrop-blur-[2px]"
    >
      <h2 id="legal-title" className="mt-0 mb-3 text-lg font-bold">{t.legal.title}</h2>
      <p className="mt-0 mb-2.5 text-soft">{t.legal.p1}</p>
      <p className="mt-0 mb-2.5 text-soft">{t.legal.p2}</p>
      <p className="mt-0 mb-2.5 text-soft">
        {t.legal.contact} <a className="text-accent2" href={`mailto:${FED.email}`}>{FED.email}</a>.
      </p>
      <div className="text-right">
        <Button popoverTarget={LEGAL_ID} popoverTargetAction="hide">{t.legal.close}</Button>
      </div>
    </div>
  );
}
