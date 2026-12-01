// Acceso del propietario, independiente de si la web está abierta o cerrada al público.
// Visitar /access/<PREVIEW_KEY> deja una cookie de un año (secreto: npx wrangler secret put PREVIEW_KEY);
// /exit la borra. Da paso a la web cerrada («Próximamente») y a las páginas privadas como /stats.
import { getCookie, setCookie, deleteCookie } from 'hono/cookie';
import { comingSoonPage } from '../pages/coming-soon.js';

const ACCESS_COOKIE = 'vcl_access';
const ACCESS_MAX_AGE = 365 * 24 * 3600;
const COOKIE_OPTS = { path: '/', secure: true, httpOnly: true, sameSite: 'Lax' };

// La cookie guarda un hash de la clave, nunca la clave
async function accessToken(env) {
  return env.PREVIEW_KEY ? sha256Hex(`vcl-access:${env.PREVIEW_KEY}`) : null;
}

/** Middleware: deja en c.var.hasAccess si la petición trae una cookie de acceso válida */
export async function accessContext(c, next) {
  const token = await accessToken(c.env);
  c.set('hasAccess', !!token && getCookie(c, ACCESS_COOKIE) === token);
  await next();
}

/** Middleware para páginas privadas: sin acceso, 404 (no se revela que existen) */
export async function requireAccess(c, next) {
  if (!c.var.hasAccess) return c.notFound();
  await next();
}

/** GET /access/:key */
export async function enter(c) {
  const token = await accessToken(c.env);
  if (!token || c.req.param('key') !== c.env.PREVIEW_KEY) {
    return c.env.COMING_SOON === 'true' ? comingSoonPage(c.var.fed) : c.notFound();
  }
  setCookie(c, ACCESS_COOKIE, token, { ...COOKIE_OPTS, maxAge: ACCESS_MAX_AGE });
  c.header('Cache-Control', 'no-store');
  return c.redirect('/', 302);
}

/** GET /exit */
export function exit(c) {
  deleteCookie(c, ACCESS_COOKIE, COOKIE_OPTS);
  c.header('Cache-Control', 'no-store');
  return c.redirect('/', 302);
}

async function sha256Hex(text) {
  const buf = await crypto.subtle.digest('SHA-256', new TextEncoder().encode(text));
  return [...new Uint8Array(buf)].map((b) => b.toString(16).padStart(2, '0')).join('');
}
