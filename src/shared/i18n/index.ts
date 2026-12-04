// Idiomas de la web. Cada página lleva el idioma delante (/es/…, /en/…); los segmentos de la URL
// son los mismos en todos los idiomas (ver ../urls.ts).
import { es } from './es';
import { en } from './en';

export const LANGS = ['es', 'en'] as const;
export type Lang = (typeof LANGS)[number];
export const DEFAULT_LANG: Lang = 'es';

export type Messages = typeof es;

export const MESSAGES: Record<Lang, Messages> = { es, en };

/** Locale para fechas y horas (Intl) */
export const LOCALES: Record<Lang, string> = { es: 'es-ES', en: 'en-GB' };
/** Locale de Open Graph */
export const OG_LOCALES: Record<Lang, string> = { es: 'es_ES', en: 'en_GB' };

export const isLang = (s: unknown): s is Lang => (LANGS as readonly unknown[]).includes(s);

/** Idioma preferido de una cabecera Accept-Language (o navigator.languages), español si no hay ninguno de los nuestros */
export function pickLang(accept: string | readonly string[] | null | undefined): Lang {
  const list = typeof accept === 'string'
    ? accept.split(',').map((part) => {
        const [tag, ...params] = part.trim().split(';');
        const q = params.map((p) => p.trim()).find((p) => p.startsWith('q='));
        return { tag: tag.toLowerCase(), q: q ? Number(q.slice(2)) || 0 : 1 };
      }).sort((a, b) => b.q - a.q).map((x) => x.tag)
    : (accept || []).map((x) => x.toLowerCase());
  for (const tag of list) {
    const base = tag.split('-')[0];
    if (isLang(base)) return base;
  }
  return DEFAULT_LANG;
}
