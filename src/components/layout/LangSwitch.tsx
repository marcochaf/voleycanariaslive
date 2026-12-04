import { Link, useLocation } from 'react-router';
import { LANGS } from '../../shared/i18n';
import { withLang } from '../../shared/urls';
import { useI18n } from '../../i18n/useI18n';

/** Enlace a la misma página en el otro idioma */
export function LangSwitch() {
  const { lang, t } = useI18n();
  const { pathname } = useLocation();
  const other = LANGS.find((l) => l !== lang)!;
  return (
    <Link
      to={withLang(pathname, other)}
      replace
      preventScrollReset
      hrefLang={other}
      lang={other}
      aria-label={t.lang.switchTo}
      title={t.lang.switchTo}
      className="rounded-full border border-line px-3 py-1 text-xs font-bold tracking-[.6px] text-muted uppercase no-underline hover:border-accent2 hover:text-ink"
    >
      {other}
    </Link>
  );
}
