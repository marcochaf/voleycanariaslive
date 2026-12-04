// Página privada de estadísticas (/stats). HTML generado en el Worker, sin JavaScript.
import { standingsPath } from '../../src/shared/urls.ts';
import { DEFAULT_LANG } from '../../src/shared/i18n/index.ts';
import { attr } from '../lib/escape.js';

const esc = (s) => String(s ?? '').replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
const num = (n) => Number(n).toLocaleString('es-ES');
const pct = (n, total) => (total ? `${((n / total) * 100).toLocaleString('es-ES', { maximumFractionDigits: 1 })} %` : '—');
const VIEW_LABELS = { calendar: 'Jornadas', standings: 'Clasificaciones', match: 'Partidos' };

export function statsPage({ fed, days, own, error, total = 0, byView = {}, categories = [], tournaments = [], groups = [], daily = [] }) {
  const link = (d, o) => `/stats?dias=${d}${o ? '&propias=1' : ''}`;
  const periods = [7, 30, 90].map((d) => `<a href="${link(d, own)}"${d === days ? ' aria-current="page"' : ''}>${d} días</a>`).join('');
  const ownToggle = `<a href="${link(days, !own)}">${own ? 'Excluir mis visitas' : 'Incluir mis visitas'}</a>`;

  const table = (title, head, rows, empty = 'Sin visitas en este periodo.') => `
    <section>
      <h2>${title}</h2>
      ${rows.length ? `<table><thead><tr>${head.map((h, i) => `<th${i ? ' class="r"' : ''}>${h}</th>`).join('')}</tr></thead><tbody>${rows.join('')}</tbody></table>` : `<p class="empty">${empty}</p>`}
    </section>`;

  const body = error
    ? `<p class="error">No se pudieron cargar las estadísticas.<br><small>${esc(error)}</small></p>`
    : `
    <div class="cards">
      <div class="card"><b>${num(total)}</b><span>Visitas</span></div>
      ${Object.entries(VIEW_LABELS).map(([k, l]) => `<div class="card"><b>${num(byView[k] || 0)}</b><span>${l}</span></div>`).join('')}
    </div>
    ${table('Categorías', ['Categoría', 'Visitas', '%'], categories.map((r) => `<tr><td>${esc(r.name)}</td><td class="r">${num(r.n)}</td><td class="r">${pct(r.n, total)}</td></tr>`))}
    ${table('Competiciones', ['Competición', 'Visitas', '%'], tournaments.slice(0, 30).map((r) => `<tr><td>${esc(r.name)}${r.category ? `<small>${esc(r.category)}</small>` : ''}</td><td class="r">${num(r.n)}</td><td class="r">${pct(r.n, total)}</td></tr>`))}
    ${table('Grupos', ['Grupo', 'Visitas', '%'], groups.slice(0, 50).map((r) => `<tr><td><a href="${attr(standingsPath(DEFAULT_LANG, r.tournament, r.name, r.id))}">${esc(r.name)}</a><small>${esc(r.tournament)}</small></td><td class="r">${num(r.n)}</td><td class="r">${pct(r.n, total)}</td></tr>`))}
    ${table('Visitas por día', ['Día', 'Visitas'], daily.map((r) => `<tr><td>${esc(new Date(r.day + 'T12:00:00Z').toLocaleDateString('es-ES', { weekday: 'short', day: 'numeric', month: 'short', timeZone: 'UTC' }))}</td><td class="r">${num(r.n)}</td></tr>`))}`;

  return html(fed, `
    <header>
      <h1>Estadísticas <small>${esc(fed.siteName)}</small></h1>
      <nav>${periods}<span class="sep"></span>${ownToggle}</nav>
      <p class="note">Visitas a jornadas, clasificaciones y partidos de los últimos ${days} días${own ? ', incluidas las tuyas' : ', sin contar las tuyas'}. No se identifica a los usuarios: cada apertura de una vista cuenta como una visita. Los datos tardan unos minutos en aparecer.</p>
    </header>
    ${body}`);
}

export function statsSetupPage(fed) {
  return html(fed, `
    <header><h1>Estadísticas</h1></header>
    <section class="setup">
      <p>Las visitas ya se están registrando, pero falta configurar la consulta:</p>
      <ol>
        <li>En Cloudflare: <b>My Profile → API Tokens → Create Token → Create Custom Token</b>, con el permiso <b>Account · Account Analytics · Read</b>.</li>
        <li>Guárdalo como secreto: <code>npx wrangler secret put CF_API_TOKEN</code></li>
        <li>Comprueba que <code>CF_ACCOUNT_ID</code> está en <code>wrangler.jsonc</code>.</li>
      </ol>
    </section>`);
}

function html(fed, content) {
  return new Response(`<!doctype html>
<html lang="es">
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width, initial-scale=1">
  <meta name="robots" content="noindex">
  <title>Estadísticas · ${esc(fed.siteName)}</title>
  <link rel="icon" href="/icons/icon.svg" type="image/svg+xml">
  <style>
    :root { color-scheme: dark; --line: #22335f; --muted: #8f9cc4; --accent: #ffcc00; --accent2: #1e88ff; }
    * { box-sizing: border-box; }
    body { margin: 0; font-family: system-ui, -apple-system, "Segoe UI", Roboto, sans-serif; color: #eef2ff; background: #070e22; }
    main { max-width: 860px; margin: 0 auto; padding: 24px 16px 48px; }
    h1 { margin: 0 0 12px; font-size: 24px; }
    h1 small { color: var(--muted); font-size: 15px; font-weight: 500; margin-left: 6px; }
    h2 { margin: 32px 0 10px; font-size: 17px; }
    nav { display: flex; flex-wrap: wrap; gap: 8px; align-items: center; }
    nav a { padding: 6px 12px; border: 1px solid var(--line); border-radius: 999px; color: #cfd7f3; text-decoration: none; font-size: 14px; }
    nav a[aria-current] { background: var(--accent); border-color: var(--accent); color: #0b1530; font-weight: 700; }
    nav .sep { flex: 1; }
    .note { color: var(--muted); font-size: 13px; line-height: 1.5; margin: 12px 0 0; }
    .cards { display: grid; grid-template-columns: repeat(auto-fit, minmax(150px, 1fr)); gap: 10px; margin-top: 24px; }
    .card { display: grid; gap: 4px; padding: 14px; border: 1px solid var(--line); border-radius: 14px; background: #111d3d; }
    .card b { font-size: 26px; font-variant-numeric: tabular-nums; }
    .card span { color: var(--muted); font-size: 13px; }
    table { width: 100%; border-collapse: collapse; font-size: 14px; font-variant-numeric: tabular-nums; }
    th, td { padding: 9px 8px; border-bottom: 1px solid var(--line); text-align: left; vertical-align: top; }
    th { color: var(--muted); font-size: 12px; font-weight: 600; text-transform: uppercase; }
    .r { text-align: right; white-space: nowrap; }
    td small { display: block; color: var(--muted); font-size: 12px; margin-top: 2px; }
    a { color: var(--accent2); }
    .empty, .error { color: var(--muted); }
    .error { color: #ffb3b3; }
    code { background: #111d3d; padding: 1px 5px; border-radius: 4px; }
    .setup li { margin-bottom: 8px; line-height: 1.5; }
  </style>
</head>
<body><main>${content}</main></body>
</html>`, { headers: { 'Content-Type': 'text/html; charset=utf-8', 'Cache-Control': 'no-store', 'X-Robots-Tag': 'noindex' } });
}
