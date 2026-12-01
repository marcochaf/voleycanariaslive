// URLs legibles de la app. Las usa el navegador (js/app.js) y el Worker de Cloudflare (worker/index.js).
// El ID numérico del final es lo único que cuenta: el texto es decorativo y, si no coincide,
// se corrige a la URL canónica (redirección 301 en el Worker, replaceState en la app).

/** "Superliga Femenina [2] 2026/27" → "superliga-femenina-2-2026-27" */
export function slugify(s) {
  return String(s ?? '')
    .normalize('NFD').replace(/[̀-ͯ]/g, '')
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '')
    .slice(0, 80) || '-';
}

export const calendarPath = (tournament, group, roundId) => `/calendario/${slugify(tournament)}/${slugify(group)}/${roundId}`;
export const standingsPath = (tournament, group, groupId) => `/clasificacion/${slugify(tournament)}/${slugify(group)}/${groupId}`;
export const matchPath = (home, away, matchId) => `/partido/${slugify(home)}-vs-${slugify(away)}/${matchId}`;

/**
 * Interpreta una ruta. Se acepta cualquier texto (o ninguno) antes del ID:
 * /calendario/123, /calendario/x/y/123 y /calendario/a/b/123/ son la misma página.
 */
export function parsePath(pathname) {
  const m = pathname.match(/^\/(calendario|clasificacion|partido)(?:\/[^/]*)*?\/(\d+)\/?$/);
  if (!m) return { type: pathname === '/' || pathname === '' ? 'home' : 'unknown' };
  const type = { calendario: 'calendar', clasificacion: 'standings', partido: 'match' }[m[1]];
  return { type, id: m[2] };
}

/** Nombre de jornada para mostrar: la API devuelve "1", "2"… */
export const roundLabel = (name) => (/^\d+$/.test(String(name).trim()) ? `Jornada ${String(name).trim()}` : String(name ?? ''));

/** Títulos de página compartidos por la app y el Worker; siteName es el de la federación (js/federations.js) */
export const pageTitles = (siteName) => ({
  calendar: (tournament, group, round) => `${roundLabel(round)} · ${tournament} · ${group} — Calendario y resultados | ${siteName}`,
  standings: (tournament, group) => `Clasificación ${tournament} · ${group} | ${siteName}`,
  match: (home, away, tournament) => `${home} vs ${away}${tournament ? ` · ${tournament}` : ''} | ${siteName}`,
});
