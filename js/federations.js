// Registro de federaciones. Cada una se sirve en su propio dominio; el dominio decide cuál se muestra.
// Lo usan el navegador (js/app.js, js/api.js) y el Worker de Cloudflare (worker/).
//
// Para añadir una federación:
//   1. Añadir una entrada aquí (managerId: identificador de la federación en Clupik/Leverade,
//      p. ej. https://api.leverade.com/managers?filter=name:<nombre exacto>).
//   2. Añadir su dominio al Worker en Cloudflare (Workers → voleycanariaslive → Settings → Domains & Routes).
//   3. Desplegar.

export const FEDERATIONS = {
  canarias: {
    id: 'canarias',
    managerId: '288589',
    federation: 'Federación Canaria de Voleibol',
    region: 'Canarias',
    tz: 'Atlantic/Canary', // Canarias va una hora por detrás de la península (Europe/Madrid)
    siteName: 'Voley Canarias Live',
    brand: ['Voley Canarias', 'Live'], // texto normal + texto resaltado del logotipo
    shortName: 'Voley Live',
    siteUrl: 'https://voleycanariaslive.stream',
    domains: ['voleycanariaslive.stream'],
    email: 'hello@voleycanariaslive.stream',
    colors: { accent: '#ffcc00', accent2: '#1e88ff' }, // amarillo y azul de Canarias
  },
};

// Federación para dominios que no están en el registro (workers.dev, localhost…).
// En el Worker se puede cambiar con la variable DEFAULT_FEDERATION.
export const DEFAULT_FEDERATION = 'canarias';

/** Federación de un dominio (sin "www."), o null si no está en el registro */
export function federationByHost(host) {
  const h = String(host || '').toLowerCase().replace(/^www\./, '').replace(/:\d+$/, '');
  return Object.values(FEDERATIONS).find((f) => f.domains.includes(h)) || null;
}

/** Federación de un id, o la de por defecto si no existe */
export function federationById(id) {
  return FEDERATIONS[id] || FEDERATIONS[DEFAULT_FEDERATION];
}

/**
 * En el navegador: la federación de la página actual. El Worker la marca en <html data-federation>;
 * si no está (p. ej. HTML servido sin pasar por el Worker), se deduce del dominio.
 */
export function currentFederation() {
  const id = globalThis.document?.documentElement?.dataset?.federation;
  return FEDERATIONS[id] || federationByHost(globalThis.location?.hostname) || FEDERATIONS[DEFAULT_FEDERATION];
}
