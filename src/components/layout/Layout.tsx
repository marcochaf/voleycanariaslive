import { useEffect, type ReactNode } from 'react';
import { Navigate, ScrollRestoration, useLocation, useParams } from 'react-router';
import { AppBar } from './AppBar';
import { Footer } from './Footer';
import { InstallBanner } from '../install/InstallBanner';
import { I18nProvider } from '../../i18n/I18nProvider';
import { useInstallPrompt } from '../../hooks/useInstallPrompt';
import { DEFAULT_LANG, isLang } from '../../shared/i18n';
import { parsePath } from '../../shared/urls';

/** Rutas sin idioma: las antiguas (/partido/…/{id}) a su versión en español; el resto, a la portada */
function legacyPath(pathname: string) {
  const p = parsePath(pathname);
  return p.type === 'calendar' || p.type === 'standings' || p.type === 'match' ? `/${DEFAULT_LANG}/${p.type}/${p.id}` : `/${DEFAULT_LANG}`;
}

/** Estructura común de todas las páginas de un idioma (/es/…, /en/…) */
export function Layout({ children }: { children: ReactNode }) {
  const { lang } = useParams();
  const { pathname } = useLocation();
  const onMatch = parsePath(pathname).type === 'match';
  const install = useInstallPrompt(onMatch);

  useEffect(() => {
    if (isLang(lang)) document.documentElement.lang = lang;
  }, [lang]);

  if (!isLang(lang)) return <Navigate to={legacyPath(pathname)} replace />;
  return (
    <I18nProvider lang={lang}>
      <AppBar />
      <main className="mx-auto w-full max-w-[960px] flex-1 p-4 fs:flex fs:max-w-none fs:flex-col fs:justify-center">
        {children}
      </main>
      <Footer roomForBanner={install.visible} />
      {install.visible && <InstallBanner ios={install.ios} onInstall={install.install} onDismiss={install.dismiss} />}
      <ScrollRestoration />
    </I18nProvider>
  );
}
