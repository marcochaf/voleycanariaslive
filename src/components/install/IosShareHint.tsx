import { useI18n } from '../../i18n/useI18n';

/** Instrucciones para iPhone/iPad: Compartir → Añadir a pantalla de inicio */
export function IosShareHint() {
  const { t } = useI18n();
  return (
    <>
      {t.install.iosBefore}{' '}
      <span className="mask-ios-share inline-block h-4.25 w-3.5 bg-accent2 align-[-3px]" aria-label={t.install.iosShare} />{' '}
      {t.install.iosAfter}
    </>
  );
}
