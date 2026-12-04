// Equipos favoritos guardados en el navegador. Cada equipo pertenece a una sola competición en la API,
// así que se guardan varios IDs de equipo. Store externo para useSyncExternalStore (hooks/useFavorites.ts).
const FAVS_KEY = 'vcl.favs.v1';
const listeners = new Set<() => void>();

function read(): ReadonlySet<string> {
  try {
    return new Set((JSON.parse(localStorage.getItem(FAVS_KEY) || '[]') as unknown[]).map(String));
  } catch {
    return new Set();
  }
}

let favs = read();

export const getFavorites = () => favs;

export function subscribeFavorites(fn: () => void) {
  listeners.add(fn);
  return () => { listeners.delete(fn); };
}

export function toggleFavorite(id: string) {
  const next = new Set(favs);
  next.has(id) ? next.delete(id) : next.add(id);
  favs = next;
  try { localStorage.setItem(FAVS_KEY, JSON.stringify([...next])); } catch {}
  listeners.forEach((fn) => fn());
}
