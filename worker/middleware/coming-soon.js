// Middleware «Próximamente»: con COMING_SOON = "true" la web queda cerrada al público.
// Solo la ve quien tenga acceso (ver middleware/access.js: /access/<clave> y /exit).
// Sin acceso, /api/* no responde, así que nadie más genera consultas a Clupik.
import { comingSoonPage } from '../pages/coming-soon.js';

// Lo que puede verse sin acceso: lo que usa la página «Próximamente», lo que necesita la app
// de Android y las rutas para entrar y salir
const OPEN_PATHS = /^\/(icons\/|\.well-known\/|robots\.txt$|access\/|exit$)/;

export async function comingSoon(c, next) {
  if (c.env.COMING_SOON !== 'true' || c.var.hasAccess) return next();

  const path = c.req.path;
  if (OPEN_PATHS.test(path)) return next();
  if (path.startsWith('/api/')) {
    c.header('Cache-Control', 'no-store');
    c.header('X-Robots-Tag', 'noindex');
    return c.json({ error: 'no disponible' }, 403);
  }
  return comingSoonPage(c.var.fed);
}
