import type { ReactNode } from 'react';

/** Mensaje cuando no hay nada que mostrar */
export function EmptyState({ children }: { children: ReactNode }) {
  return <div className="col-span-full px-4 py-10 text-center text-muted">{children}</div>;
}
