import { useCallback, useSyncExternalStore } from 'react';
import { getFavorites, subscribeFavorites, toggleFavorite } from '../lib/favorites';

/** Equipos favoritos: isFav(id) y toggle(id). Todos los componentes se actualizan a la vez */
export function useFavorites() {
  const favs = useSyncExternalStore(subscribeFavorites, getFavorites);
  const isFav = useCallback((id: string | null | undefined) => id != null && favs.has(String(id)), [favs]);
  return { isFav, toggle: toggleFavorite };
}
