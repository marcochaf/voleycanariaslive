import type { ReactNode } from 'react';
import { Card } from '../ui/Card';

/** Tarjeta con los tres desplegables: en columna en el móvil, en fila en pantallas anchas */
export function Filters({ children }: { children: ReactNode }) {
  return (
    <Card className="grid grid-cols-[minmax(0,1fr)] gap-3 p-3.5 md:grid-cols-[minmax(0,1fr)_minmax(0,1.6fr)_minmax(0,1.4fr)]">
      {children}
    </Card>
  );
}
