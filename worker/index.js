// Worker de Cloudflare (Hono). Solo reparte las peticiones; cada parte vive en su módulo:
//   middleware/site.js         federación del dominio, dominio canónico y si se puede indexar (c.var.fed, .site, .indexable)
//   middleware/access.js       acceso del propietario: /access/<clave>, /exit y c.var.hasAccess
//   middleware/coming-soon.js  web cerrada al público con «Próximamente»
//   routes/crawlers.js         /robots.txt y /sitemap.xml
//   routes/views.js            POST /api/view → estadísticas anónimas (Analytics Engine)
//   routes/stats.js            /stats → página privada de estadísticas
//   routes/api-proxy.js        /api/* → API de Clupik con caché compartida
//   routes/seo-pages.js        /partido/…, /calendario/…, /clasificacion/… con metadatos para buscadores
//   lib/branding.js            marca de la federación en el HTML y /manifest.webmanifest
// Todo lo demás son los ficheros estáticos de la web (binding ASSETS); el HTML sale con la marca de la federación.
import { Hono } from 'hono';
import { parsePath } from '../js/urls.js';
import { siteContext } from './middleware/site.js';
import { accessContext, requireAccess, enter, exit } from './middleware/access.js';
import { comingSoon } from './middleware/coming-soon.js';
import { robots, sitemap } from './routes/crawlers.js';
import { recordView } from './routes/views.js';
import { stats } from './routes/stats.js';
import { apiProxy } from './routes/api-proxy.js';
import { seoPage } from './routes/seo-pages.js';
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

app.all('*', async (c) => {
  const p = parsePath(c.req.path);
  if (p.type === 'match' || p.type === 'calendar' || p.type === 'standings') return seoPage(c, p);
  const res = await c.env.ASSETS.fetch(c.req.raw);
  return (res.headers.get('Content-Type') || '').includes('text/html') ? brandHtml(res, c.var.fed) : res;
});

export default app;
