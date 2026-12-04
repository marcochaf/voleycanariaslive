// Worker de Cloudflare (Hono). Solo reparte las peticiones; cada parte vive en su módulo:
//   middleware/site.js         federación del dominio, dominio canónico y si se puede indexar (c.var.fed, .site, .indexable)
//   middleware/access.js       acceso del propietario: /access/<clave>, /exit y c.var.hasAccess
//   middleware/coming-soon.js  web cerrada al público con «Próximamente»
//   routes/crawlers.js         /robots.txt y /sitemap.xml
//   routes/views.js            POST /api/view → estadísticas anónimas (Analytics Engine)
//   routes/stats.js            /stats → página privada de estadísticas
//   routes/api-proxy.js        /api/* → API de Clupik con caché compartida
//   routes/seo-pages.js        /<idioma>/match/…, /calendar/…, /standings/… con metadatos para buscadores
//   lib/branding.js            marca de la federación e idioma en el HTML y /manifest.webmanifest
// La raíz (/) redirige a /es o /en según el idioma del navegador.
// Todo lo demás son los ficheros estáticos de la web (binding ASSETS, compilados por Vite);
// el HTML sale con la marca de la federación.
import { Hono } from 'hono';
import { parsePath, homePath } from '../src/shared/urls.ts';
import { pickLang, DEFAULT_LANG } from '../src/shared/i18n/index.ts';
import { siteContext } from './middleware/site.js';
import { accessContext, requireAccess, enter, exit } from './middleware/access.js';
import { comingSoon } from './middleware/coming-soon.js';
import { robots, sitemap } from './routes/crawlers.js';
import { recordView } from './routes/views.js';
import { stats } from './routes/stats.js';
import { apiProxy } from './routes/api-proxy.js';
import { seoPage, alternateLinks } from './routes/seo-pages.js';
import { brandHtml, manifest } from './lib/branding.js';

const app = new Hono();

app.use('*', siteContext);
app.use('*', accessContext);
app.use('*', comingSoon);

app.get('/access/:key', enter);
app.get('/exit', exit);
app.get('/stats', requireAccess, stats);
app.get('/robots.txt', robots);
app.get('/sitemap.xml', sitemap);
app.get('/manifest.webmanifest', manifest);
app.post('/api/view', recordView);
app.all('/api/*', apiProxy);

app.get('/', (c) => {
  const url = new URL(c.req.url);
  c.header('Vary', 'Accept-Language');
  c.header('Cache-Control', 'no-store');
  return c.redirect(homePath(pickLang(c.req.header('Accept-Language'))) + url.search, 302);
});

app.all('*', async (c) => {
  const p = parsePath(c.req.path);
  if (p.type === 'match' || p.type === 'calendar' || p.type === 'standings') return seoPage(c, p);
  const res = await c.env.ASSETS.fetch(c.req.raw);
  if (!(res.headers.get('Content-Type') || '').includes('text/html')) return res;
  const branded = brandHtml(res, c.var.fed, (p.type !== 'root' && p.lang) || DEFAULT_LANG);
  if (p.type !== 'home') return branded;
  // Portada de cada idioma: enlaces a la otra versión para los buscadores
  const links = alternateLinks(c.var.site, homePath(p.lang)).join('\n  ');
  return new HTMLRewriter().on('head', { element: (el) => el.append(`  ${links}\n`, { html: true }) }).transform(branded);
});

export default app;
