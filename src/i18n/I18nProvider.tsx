// Idioma de la página (sale de la URL: /es/…, /en/…) y sus textos
import { createContext, type ReactNode } from 'react';
import { DEFAULT_LANG, MESSAGES, type Lang, type Messages } from '../shared/i18n';

export interface I18n {
  lang: Lang;
  t: Messages;
}

export const I18nContext = createContext<I18n>({ lang: DEFAULT_LANG, t: MESSAGES[DEFAULT_LANG] });

export function I18nProvider({ lang, children }: { lang: Lang; children: ReactNode }) {
  return <I18nContext value={{ lang, t: MESSAGES[lang] }}>{children}</I18nContext>;
}
