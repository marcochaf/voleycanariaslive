import { useContext } from 'react';
import { I18nContext, type I18n } from './I18nProvider';

/** Idioma actual y sus textos: const { t, lang } = useI18n() */
export const useI18n = (): I18n => useContext(I18nContext);
