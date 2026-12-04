import { Button } from '../ui/Button';
import { IosShareHint } from './IosShareHint';
import { FED } from '../../lib/federation';
import { useI18n } from '../../i18n/useI18n';

interface Props {
  ios: boolean;
  onInstall: () => void;
  onDismiss: () => void;
}

/** Aviso flotante para instalar la app */
export function InstallBanner({ ios, onInstall, onDismiss }: Props) {
  const { t } = useI18n();
  return (
    <aside
      aria-label={t.install.aria}
      className="fixed right-3 bottom-[calc(env(safe-area-inset-bottom)+12px)] left-3 z-40 mx-auto flex max-w-[560px] animate-install-in items-center gap-3 rounded-card border border-line bg-linear-to-b from-card2 to-card py-3 pr-2 pl-3 shadow-[0_12px_40px_-8px_rgba(0,0,0,.6)] fs:hidden"
    >
      <img src="/icons/icon-192.png" alt="" width={40} height={40} className="shrink-0 rounded-[10px]" />
      <div className="grid min-w-0 flex-1 gap-0.5">
        <b>{t.install.title(FED.shortName)}</b>
        <small className="text-[13px] leading-[1.35] text-muted">{ios ? <IosShareHint /> : t.install.android}</small>
      </div>
      {!ios && <Button className="m-0 shrink-0 border-transparent bg-accent font-bold text-navy" onClick={onInstall}>{t.install.button}</Button>}
      <button type="button" aria-label={t.install.close} onClick={onDismiss} className="size-9 shrink-0 rounded-full text-2xl leading-none text-muted hover:bg-white/6 hover:text-ink">×</button>
    </aside>
  );
}
