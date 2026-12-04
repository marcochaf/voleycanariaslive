// POST /api/view: la app avisa de cada vista (jornada, clasificación o partido) para las estadísticas.
// Se guarda en Workers Analytics Engine (binding STATS) SIN identificar al usuario: ni IP, ni cookie,
// ni identificador; solo qué se vio. Así no hace falta pedir consentimiento de cookies.
// Las visitas de quien tiene acceso (el propietario) se marcan como internas para poder excluirlas.
//
// Esquema del dato (dataset voley_canarias_live):
//   blob1 vista ("calendar" | "standings" | "match")   blob2 competición   blob3 grupo
//   blob4 jornada   blob5 partido   blob6 interna ("1" | "0")   blob7 federación (src/shared/federations.ts)
//   double1 = 1   index1 = competición
// (Las visitas anteriores a varias federaciones no tienen blob7: son de la federación por defecto.)
const VIEWS = new Set(['calendar', 'standings', 'match']);
const ID = /^\d{1,12}$/;

export async function recordView(c) {
  let body;
  try {
    body = JSON.parse(await c.req.text());
  } catch {
    return c.body(null, 400);
  }
  const id = (v) => (ID.test(String(v ?? '')) ? String(v) : '');
  const view = VIEWS.has(body?.v) ? body.v : null;
  const tournament = id(body.t);
  if (!view || !tournament) return c.body(null, 400);

  // Sin el binding (p. ej. en local sin configurar) no se guarda nada, pero la app no se entera
  c.env.STATS?.writeDataPoint({
    indexes: [tournament],
    blobs: [view, tournament, id(body.g), id(body.r), id(body.m), c.var.hasAccess ? '1' : '0', c.var.fed.id],
    doubles: [1],
  });
  c.header('Cache-Control', 'no-store');
  return c.body(null, 204);
}
