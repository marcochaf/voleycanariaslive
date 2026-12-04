/// <reference lib="webworker" />
// Service worker: la app (ficheros con hash de Vite) en caché para usarla sin conexión; los datos, siempre de red.
// vite-plugin-pwa (modo injectManifest) lo compila a /sw.js y rellena self.__WB_MANIFEST con los ficheros de la web.
// Se sirve en /sw.js, igual que el anterior, así que lo sustituye en los navegadores que ya lo tenían.
import { cleanupOutdatedCaches, matchPrecache, precache } from 'workbox-precaching';

declare const self: ServiceWorkerGlobalScope;

const IMG_CACHE = 'vcl-img';

// Solo se guardan; las respuestas las decide el fetch de abajo (la navegación va antes a la red)
precache(self.__WB_MANIFEST);
cleanupOutdatedCaches();

self.addEventListener('install', () => self.skipWaiting());

self.addEventListener('activate', (e) => {
  // Cachés del service worker anterior (vcl-v1…vcl-v23 y sus imágenes)
  e.waitUntil(
    caches.keys()
      .then((keys) => Promise.all(keys.filter((k) => /^vcl-v\d+/.test(k)).map((k) => caches.delete(k))))
      .then(() => self.clients.claim()),
  );
});

self.addEventListener('fetch', (e) => {
  const req = e.request;
  if (req.method !== 'GET') return;
  const url = new URL(req.url);

  // Marcadores: nunca de caché
  if (url.hostname === 'api.leverade.com' || (url.origin === location.origin && url.pathname.startsWith('/api/'))) return;

  // Escudos de equipos: primero caché
  if (url.hostname === 'cdn.leverade.com') {
    e.respondWith(caches.open(IMG_CACHE).then(async (c) => {
      const hit = await c.match(req);
      if (hit) return hit;
      const res = await fetch(req);
      if (res.ok || res.type === 'opaque') c.put(req, res.clone());
      return res;
    }));
    return;
  }

  if (url.origin !== location.origin) return;

  // Páginas: red primero, porque el Worker añade título, idioma y datos de cada página;
  // sin conexión, la app desde caché (ella interpreta la ruta)
  if (req.mode === 'navigate') {
    e.respondWith(fetch(req).catch(async () => (await matchPrecache('/index.html')) || Response.error()));
    return;
  }

  // Ficheros de la app (con hash, no cambian): de la caché si están; si no, de la red
  e.respondWith(matchPrecache(url.pathname).then((hit) => hit || fetch(req)));
});
