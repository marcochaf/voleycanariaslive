// Personalización por federación e idioma: el HTML de la app (idioma, título, descripción, colores)
// y el manifiesto de la app instalable. La federación sale del dominio (middleware/site.js).
// La cabecera y el pie los pinta la app (React) con la federación de <html data-federation>.
import { MESSAGES, DEFAULT_LANG } from '../../src/shared/i18n/index.ts';

export const siteDescription = (fed, lang = DEFAULT_LANG) => MESSAGES[lang].seo.siteDescription(fed.federation);

/** Aplica la marca de la federación y el idioma a una respuesta HTML de la app */
export function brandHtml(res, fed, lang = DEFAULT_LANG) {
  const colors = fed.colors
    ? `<style>:root{${fed.colors.accent ? `--accent:${fed.colors.accent};` : ''}${fed.colors.accent2 ? `--accent2:${fed.colors.accent2};` : ''}}</style>`
    : '';
  return new HTMLRewriter()
    .on('html', { element: (el) => { el.setAttribute('data-federation', fed.id); el.setAttribute('lang', lang); } })
    .on('title', { element: (el) => el.setInnerContent(fed.siteName) })
    .on('meta[name="description"]', { element: (el) => el.setAttribute('content', siteDescription(fed, lang)) })
    .on('meta[name="apple-mobile-web-app-title"]', { element: (el) => el.setAttribute('content', fed.shortName) })
    .on('head', { element: (el) => { if (colors) el.append(colors, { html: true }); } })
    .transform(res);
}

/** GET /manifest.webmanifest: nombre y descripción de la federación; iconos comunes */
export function manifest(c) {
  const fed = c.var.fed;
  const body = {
    name: fed.siteName,
    short_name: fed.shortName,
    description: siteDescription(fed),
    lang: DEFAULT_LANG,
    // La raíz redirige al idioma del navegador (worker/index.js)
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
