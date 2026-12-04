// URLs legibles de la app. Las usa el navegador (src/) y el Worker de Cloudflare (worker/).
// Formato: /<idioma>/<sección>/<texto>/<id>, con los segmentos de sección en inglés en todos los idiomas:
//   /es/calendar/<competición>/<grupo>/<roundId>   /es/standings/<competición>/<grupo>/<groupId>
//   /es/match/<local>-vs-<visitante>/<matchId>      (y lo mismo con /en/)
// El ID numérico del final es lo único que cuenta: el texto es decorativo y, si no coincide,
// se corrige a la URL canónica (redirección 301 en el Worker, navegación con replace en la app).
// Las URLs antiguas sin idioma (/calendario/…, /clasificacion/…, /partido/…) se reconocen como legacy.
import { DEFAULT_LANG, isLang, MESSAGES, type Lang } from './i18n';

export type PageType = 'calendar' | 'standings' | 'match';

export type ParsedPath =
  | { type: 'root' }
  | { type: 'home'; lang: Lang }
  | { type: PageType; lang: Lang; id: string; legacy?: true }
  | { type: 'unknown'; lang: Lang | null };

/** "Superliga Femenina [2] 2026/27" → "superliga-femenina-2-2026-27" */
export function slugify(s: unknown): string {
  return String(s ?? '')
    .normalize('NFD').replace(/[̀-ͯ]/g, '')
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '')
    .slice(0, 80) || '-';
}

export const homePath = (lang: Lang) => `/${lang}`;
export const calendarPath = (lang: Lang, tournament: string, group: string, roundId: string) =>
  `/${lang}/calendar/${slugify(tournament)}/${slugify(group)}/${roundId}`;
export const standingsPath = (lang: Lang, tournament: string, group: string, groupId: string) =>
  `/${lang}/standings/${slugify(tournament)}/${slugify(group)}/${groupId}`;
export const matchPath = (lang: Lang, home: string, away: string, matchId: string) =>
  `/${lang}/match/${slugify(home)}-vs-${slugify(away)}/${matchId}`;

const PAGE_RE = /^\/(calendar|standings|match)(?:\/[^/]*)*?\/(\d+)\/?$/;
const LEGACY_RE = /^\/(calendario|clasificacion|partido)(?:\/[^/]*)*?\/(\d+)\/?$/;
const LEGACY_TYPES: Record<string, PageType> = { calendario: 'calendar', clasificacion: 'standings', partido: 'match' };

/**
 * Interpreta una ruta. Se acepta cualquier texto (o ninguno) antes del ID:
 * /es/calendar/123, /es/calendar/x/y/123 y /es/calendar/a/b/123/ son la misma página.
 */
export function parsePath(pathname: string): ParsedPath {
  if (pathname === '/' || pathname === '') return { type: 'root' };
  const legacy = pathname.match(LEGACY_RE);
  if (legacy) return { type: LEGACY_TYPES[legacy[1]], lang: DEFAULT_LANG, id: legacy[2], legacy: true };

  const [, first = '', rest = ''] = pathname.match(/^\/([^/]*)(\/.*)?$/) || [];
  if (!isLang(first)) return { type: 'unknown', lang: null };
  if (rest === '' || rest === '/') return { type: 'home', lang: first };
  const m = rest.match(PAGE_RE);
  if (!m) return { type: 'unknown', lang: first };
  return { type: m[1] as PageType, lang: first, id: m[2] };
}

/** La misma ruta en otro idioma (los segmentos y los IDs no cambian, solo el prefijo) */
export function withLang(pathname: string, lang: Lang): string {
  const m = pathname.match(/^\/([^/]+)(\/.*)?$/);
  if (m && isLang(m[1])) return `/${lang}${m[2] || ''}`;
  return `/${lang}${pathname === '/' ? '' : pathname}`;
}

/** Nombre de jornada para mostrar: la API devuelve "1", "2"… */
export const roundLabel = (name: unknown, lang: Lang): string => {
  const s = String(name ?? '').trim();
  return /^\d+$/.test(s) ? MESSAGES[lang].round.name(s) : s;
};

/** Títulos de página compartidos por la app y el Worker; siteName es el de la federación */
export const pageTitles = (lang: Lang, siteName: string) => {
  const seo = MESSAGES[lang].seo;
  return {
    calendar: (tournament: string, group: string, round: string) => seo.calendarTitle(roundLabel(round, lang), tournament, group, siteName),
    standings: (tournament: string, group: string) => seo.standingsTitle(tournament, group, siteName),
    match: (home: string, away: string, tournament: string) => seo.matchTitle(home, away, tournament, siteName),
  };
};
