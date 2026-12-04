import { useCallback } from 'react';

/** Pantalla completa de toda la página (modo TV) */
export function useFullscreen() {
  return useCallback(() => {
    if (document.fullscreenElement) document.exitFullscreen();
    else document.documentElement.requestFullscreen?.().catch(() => {});
  }, []);
}
