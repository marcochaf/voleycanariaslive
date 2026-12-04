import { LegalPopover, LEGAL_ID } from './LegalPopover';
import { ClupikCredit } from './ClupikCredit';
import { FED } from '../../lib/federation';
import { useI18n } from '../../i18n/useI18n';
import { cn } from '../../lib/cn';

/** Pie: copyright, aviso legal y fuente de los datos. Con el aviso de instalación deja sitio debajo */
export function Footer({ roomForBanner }: { roomForBanner: boolean }) {
  const { t } = useI18n();
  return (
    <footer
      className={cn(
        'mx-auto mt-2 w-[calc(100%-32px)] max-w-[928px] border-t border-white pt-4 text-center text-xs leading-normal text-muted fs:hidden',
        roomForBanner ? 'pb-[calc(env(safe-area-inset-bottom)+100px)]' : 'pb-[calc(env(safe-area-inset-bottom)+16px)]',
      )}
    >
      <p className="m-0">
        <span>© {new Date().getFullYear()} {FED.siteName}</span>
        {' · '}
        <button type="button" popoverTarget={LEGAL_ID} className="hover:text-ink hover:underline">{t.footer.legal}</button>
        {' · '}
        <ClupikCredit campaign="credits" />
      </p>
      <LegalPopover />
    </footer>
  );
}
