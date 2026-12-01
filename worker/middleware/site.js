// Middleware que decide, para cada petición, la federación, el dominio canónico y si se puede indexar.
// - Federación (c.var.fed): la del dominio (js/federations.js); en dominios fuera del registro
//   (workers.dev, localhost…) la de la variable DEFAULT_FEDERATION.
// - Dominio canónico (c.var.site): el siteUrl de la federación; SITE_URL lo sustituye (útil en local).
// - Indexable (c.var.indexable): solo en el dominio canónico y si ALLOW_INDEXING no es "false".
//   Con "false" se bloquea todo: robots.txt con Disallow y X-Robots-Tag: noindex en las páginas del Worker.
//   Las páginas estáticas llevan noindex desde _headers: hay que quitarlo de allí al reactivar.
import { federationByHost, federationById } from '../../js/federations.js';

export async function siteContext(c, next) {
  const url = new URL(c.req.url);
  const fed = federationByHost(url.hostname) || federationById(c.env.DEFAULT_FEDERATION);
  const site = (c.env.SITE_URL || fed.siteUrl).replace(/\/$/, '');
  c.set('fed', fed);
  c.set('site', site);
  c.set('indexable', url.origin === site && c.env.ALLOW_INDEXING !== 'false');
  await next();
}
