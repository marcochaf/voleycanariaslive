// Selección de la portada (categoría → competición → grupo → jornada, y pestaña).
// Lo elegido se guarda tal cual (Selection); lo que se muestra se resuelve con los datos cargados:
// si lo guardado ya no existe, se toma la única opción disponible o, para la jornada, la del día.
import type { Category, Group, Round, Tournament } from '../api/types';
import { pickDefaultRound } from './rounds';
import type { Lang } from '../shared/i18n';
import { calendarPath, homePath, pageTitles, standingsPath } from '../shared/urls';

export type Tab = 'matches' | 'standings';

export interface Selection {
  catId?: string;
  tournamentId?: string;
  groupId?: string;
  /** Solo llega de la URL o del selector de jornada; no se guarda entre visitas */
  roundId?: string;
  tab: Tab;
}

export function resolveCategory(cats: Category[] | undefined, sel: Selection): Category | null {
  if (!cats) return null;
  if (sel.catId != null) return cats.find((c) => c.id === sel.catId) || null;
  // Al abrir una URL solo se conoce la competición: la categoría es la que la contiene
  return sel.tournamentId ? cats.find((c) => c.tournaments.some((t) => t.id === sel.tournamentId)) || null : null;
}

export function resolveTournament(cat: Category | null, sel: Selection): Tournament | null {
  if (!cat) return null;
  return cat.tournaments.find((t) => t.id === sel.tournamentId) || (cat.tournaments.length === 1 ? cat.tournaments[0] : null);
}

export function resolveGroup(groups: Group[] | undefined, sel: Selection): Group | null {
  if (!groups) return null;
  return groups.find((g) => g.id === sel.groupId) || (groups.length === 1 ? groups[0] : null);
}

export function resolveRound(rounds: Round[] | undefined, sel: Selection, today?: string): Round | null {
  if (!rounds) return null;
  return rounds.find((r) => r.id === sel.roundId) || pickDefaultRound(rounds, today);
}

/** URL, título y vista de estadísticas de lo que se está viendo en la portada */
export function homeView(lang: Lang, siteName: string, tab: Tab, t: Tournament | null, g: Group | null, r: Round | null) {
  const titles = pageTitles(lang, siteName);
  if (t && g && tab === 'standings') {
    return { path: standingsPath(lang, t.name, g.name, g.id), title: titles.standings(t.name, g.name), view: 'standings' as const, ids: { t: t.id, g: g.id } };
  }
  if (t && g && r) {
    return { path: calendarPath(lang, t.name, g.name, r.id), title: titles.calendar(t.name, g.name, r.name), view: 'calendar' as const, ids: { t: t.id, g: g.id, r: r.id } };
  }
  return { path: homePath(lang), title: siteName, view: null, ids: null };
}

/** Lo que se guarda entre visitas (misma clave y formato que la versión anterior de la app) */
export const STORE_KEY = 'vcl.selection.v1';

export function loadSelection(): Selection {
  try {
    const s = JSON.parse(localStorage.getItem(STORE_KEY) || 'null') || {};
    return {
      catId: s.catId || undefined,
      tournamentId: s.tournamentId || undefined,
      groupId: s.groupId || undefined,
      tab: s.tab === 'standings' ? 'standings' : 'matches',
    };
  } catch {
    return { tab: 'matches' };
  }
}

export function saveSelection(s: Pick<Selection, 'catId' | 'tournamentId' | 'groupId' | 'tab'>): void {
  try {
    localStorage.setItem(STORE_KEY, JSON.stringify({ catId: s.catId || '', tournamentId: s.tournamentId || '', groupId: s.groupId || '', tab: s.tab }));
  } catch {}
}
