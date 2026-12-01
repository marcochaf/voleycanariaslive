// Personalización por federación: el HTML de la app (textos data-fed, título, descripción, colores)
// y el manifiesto de la app instalable. La federación sale del dominio (middleware/site.js).
const esc = (s) => String(s ?? '').replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');

export const siteDescription = (fed) => `Marcadores en directo de los partidos de la ${fed.federation}`;

/** Aplica la marca de la federación a una respuesta HTML de la app */
export function brandHtml(res, fed) {
  const colors = fed.colors
    ? `<style>:root{${fed.colors.accent ? `--accent:${fed.colors.accent};` : ''}${fed.colors.accent2 ? `--accent2:${fed.colors.accent2};` : ''}}</style>`
    : '';
  return new HTMLRewriter()
    .on('html', { element: (el) => el.setAttribute('data-federation', fed.id) })
    .on('title', { element: (el) => el.setInnerContent(fed.siteName) })
    .on('meta[name="description"]', { element: (el) => el.setAttribute('content', siteDescription(fed)) })
    .on('meta[name="apple-mobile-web-app-title"]', { element: (el) => el.setAttribute('content', fed.shortName) })
    .on('head', { element: (el) => { if (colors) el.append(colors, { html: true }); } })
    .on('[data-fed="brand"]', { element: (el) => el.setInnerContent(`${esc(fed.brand[0])} <b>${esc(fed.brand[1])}</b>`, { html: true }) })
    .on('[data-fed="copyright"]', { element: (el) => el.setInnerContent(`© ${new Date().getFullYear()} ${fed.siteName}`) })
    .on('[data-fed="email"]', { element: (el) => { el.setAttribute('href', `mailto:${fed.email}`); el.setInnerContent(fed.email); } })
    .transform(res);
}

/** GET /manifest.webmanifest: nombre y descripción de la federación; iconos comunes */
export function manifest(c) {
  const fed = c.var.fed;
  const body = {
    name: fed.siteName,
    short_name: fed.shortName,
    description: siteDescription(fed),
    lang: 'es',
    start_url: '/',
    scope: '/',
    display: 'standalone',
    orientation: 'any',
    background_color: '#070e22',
    theme_color: '#0b1530',
    icons: [
      { src: '/icons/icon.svg', sizes: 'any', type: 'image/svg+xml', purpose: 'any' },
      { src: '/icons/icon-192.png', sizes: '192x192', type: 'image/png', purpose: 'any' },
      { src: '/icons/icon-512.png', sizes: '512x512', type: 'image/png', purpose: 'any' },
      { src: '/icons/icon-maskable-192.png', sizes: '192x192', type: 'image/png', purpose: 'maskable' },
      { src: '/icons/icon-maskable-512.png', sizes: '512x512', type: 'image/png', purpose: 'maskable' },
    ],
  };
  return new Response(JSON.stringify(body, null, 2), {
    headers: { 'Content-Type': 'application/manifest+json', 'Cache-Control': 'no-cache', 'X-Robots-Tag': 'noindex' },
  });
}
