// Fechas y horas para mostrar, en el idioma de la página
import { LOCALES, MESSAGES, type Lang } from '../shared/i18n';
import { addDay, todayYMD } from '../lib/dates';

const noon = (ymd: string) => new Date(ymd + 'T12:00:00Z');

/** Hoy / Ayer / Mañana, o null si es otro día */
export function relativeDay(ymd: string, lang: Lang, today = todayYMD()): string | null {
  const d = MESSAGES[lang].days;
  if (ymd === today) return d.today;
  if (ymd === addDay(today, -1)) return d.yesterday;
  if (ymd === addDay(today, 1)) return d.tomorrow;
  return null;
}

/** "Hoy" o "sáb, 6 dic" */
export function fmtDay(ymd: string, lang: Lang, today?: string): string {
  return relativeDay(ymd, lang, today)
    ?? noon(ymd).toLocaleDateString(LOCALES[lang], { weekday: 'short', day: 'numeric', month: 'short', timeZone: 'UTC' });
}

/** "Hoy · sábado, 6 de diciembre" o "sábado, 6 de diciembre" */
export function fmtDayLong(ymd: string, lang: Lang, today?: string): string {
  const full = noon(ymd).toLocaleDateString(LOCALES[lang], { weekday: 'long', day: 'numeric', month: 'long', timeZone: 'UTC' });
  const rel = relativeDay(ymd, lang, today);
  return rel ? `${rel} · ${full}` : full;
}

/** Rango de fechas de una jornada */
export function fmtRange(from: string | null, to: string | null, lang: Lang, noDate: string): string {
  if (!from) return noDate;
  return from === to || !to ? fmtDay(from, lang) : `${fmtDay(from, lang)} – ${fmtDay(to, lang)}`;
}

/** Hora actual "HH:mm:ss" */
export const fmtClock = (lang: Lang) => new Date().toLocaleTimeString(LOCALES[lang], { hour: '2-digit', minute: '2-digit', second: '2-digit' });
