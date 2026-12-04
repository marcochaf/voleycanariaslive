import type { ReactNode } from 'react';

/** Barra sobre el marcador: enlace de vuelta a la izquierda, acciones a la derecha */
export function ScoreboardTopBar({ children }: { children: ReactNode }) {
  return <div className="mb-3 flex items-center justify-between">{children}</div>;
}
