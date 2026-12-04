import type { ReactNode } from 'react';

/** Rejilla de la lista de partidos: una columna en el móvil, dos en pantallas anchas */
export function ListGrid({ children }: { children: ReactNode }) {
  return <section className="grid grid-cols-[minmax(0,1fr)] gap-3 md:grid-cols-2">{children}</section>;
}
