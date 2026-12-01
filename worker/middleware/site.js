// Middleware que calcula, para cada petición, el dominio canónico y si la página se puede indexar.
// Solo el dominio principal se indexa (workers.dev y las previews no), y solo si ALLOW_INDEXING no es "false".
// Con "false" se bloquea todo: robots.txt con Disallow y X-Robots-Tag: noindex en las páginas del Worker.
// Las páginas estáticas (/, …) llevan noindex desde _headers: hay que quitarlo de allí al reactivar.
export async function siteContext(c, next) {
  const origin = new URL(c.req.url).origin;
  const site = (c.env.SITE_URL || origin).replace(/\/$/, '');
  c.set('site', site);
  c.set('indexable', origin === site && c.env.ALLOW_INDEXING !== 'false');
  await next();
}
