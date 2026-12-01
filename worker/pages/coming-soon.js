// Página «Próximamente» que ve el público mientras la web está cerrada (ver middleware/coming-soon.js)
import { SITE_NAME } from '../../js/urls.js';

export function comingSoonPage() {
  return new Response(COMING_SOON_HTML, {
    headers: { 'Content-Type': 'text/html; charset=utf-8', 'Cache-Control': 'no-store', 'X-Robots-Tag': 'noindex' },
  });
}

const COMING_SOON_HTML = `<!doctype html>
<html lang="es">
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width, initial-scale=1, viewport-fit=cover">
  <title>${SITE_NAME} · Próximamente</title>
  <meta name="robots" content="noindex">
  <meta name="theme-color" content="#0b1530">
  <link rel="icon" href="/icons/icon.svg" type="image/svg+xml">
  <style>
    :root { color-scheme: dark; }
    * { box-sizing: border-box; }
    body {
      margin: 0; min-height: 100dvh; display: grid; place-items: center; padding: 24px 16px;
      font-family: system-ui, -apple-system, "Segoe UI", Roboto, sans-serif; color: #eef2ff; text-align: center;
      background: radial-gradient(1200px 600px at 50% -200px, #14275a 0%, #070e22 60%) fixed, #070e22;
    }
    main { max-width: 440px; display: grid; gap: 14px; justify-items: center; }
    img { width: 72px; height: 72px; }
    h1 { margin: 0; font-size: 24px; font-weight: 700; }
    h1 b { color: #ffcc00; }
    .soon { margin: 0; display: inline-block; padding: 6px 14px; border-radius: 999px; font-size: 13px; font-weight: 700; letter-spacing: .8px; text-transform: uppercase; color: #0b1530; background: #ffcc00; }
    p { margin: 0; color: #cfd7f3; line-height: 1.55; }
    small { color: #8f9cc4; }
    a { color: #1e88ff; }
  </style>
</head>
<body>
  <main>
    <img src="/icons/icon.svg" alt="" width="72" height="72">
    <h1>Voley Canarias <b>Live</b></h1>
    <p class="soon">Próximamente</p>
    <p>Marcadores de voleibol en directo para seguir los partidos desde la grada, en cualquier móvil y sin instalar nada.</p>
    <small>Contacto: <a href="mailto:hello@voleycanariaslive.stream">hello@voleycanariaslive.stream</a></small>
  </main>
</body>
</html>
`;
