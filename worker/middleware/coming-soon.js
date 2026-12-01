// Middleware «Próximamente»: con COMING_SOON = "true" la web queda cerrada al público.
// Solo la ve quien tenga la cookie de acceso, que se obtiene visitando /access/<PREVIEW_KEY>
// (secreto de Cloudflare: npx wrangler secret put PREVIEW_KEY). /exit la borra.
// Sin cookie, /api/* no responde, así que nadie más genera consultas a Clupik.
import { getCookie, setCookie, deleteCookie } from 'hono/cookie';
import { comingSoonPage } from '../pages/coming-soon.js';

const ACCESS_COOKIE = 'vcl_access';
const ACCESS_MAX_AGE = 365 * 24 * 3600;
const COOKIE_OPTS = { path: '/', secure: true, httpOnly: true, sameSite: 'Lax' };
// Lo que puede verse sin acceso: lo que usa la página «Próximamente» y lo que necesita la app de Android
const OPEN_PATHS = /^\/(icons\/|\.well-known\/|robots\.txt$)/;

export async function comingSoon(c, next) {
  if (c.env.COMING_SOON !== 'true') return next();

  const path = c.req.path;
  const key = c.env.PREVIEW_KEY;
  // La cookie guarda un hash de la clave, nunca la clave
  const token = key ? await sha256Hex(`vcl-access:${key}`) : null;

  if (path.startsWith('/access/')) {
    if (!token || path.slice('/access/'.length) !== key) return comingSoonPage();
    setCookie(c, ACCESS_COOKIE, token, { ...COOKIE_OPTS, maxAge: ACCESS_MAX_AGE });
    c.header('Cache-Control', 'no-store');
    return c.redirect('/', 302);
  }
  if (path === '/exit') {
    deleteCookie(c, ACCESS_COOKIE, COOKIE_OPTS);
    c.header('Cache-Control', 'no-store');
    return c.redirect('/', 302);
  }
  if (token && getCookie(c, ACCESS_COOKIE) === token) return next(); // acceso concedido
  if (OPEN_PATHS.test(path)) return next();
  if (path.startsWith('/api/')) {
    c.header('Cache-Control', 'no-store');
    c.header('X-Robots-Tag', 'noindex');
    return c.json({ error: 'no disponible' }, 403);
  }
  return comingSoonPage();
}

async function sha256Hex(text) {
  const buf = await crypto.subtle.digest('SHA-256', new TextEncoder().encode(text));
  return [...new Uint8Array(buf)].map((b) => b.toString(16).padStart(2, '0')).join('');
}
