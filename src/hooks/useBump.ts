import { useState } from 'react';

/**
 * Contador que sube cada vez que `value` cambia dentro del mismo `scope` (p. ej. el mismo set).
 * Úsalo como `key` para reiniciar la animación de un elemento.
 * (Patrón de React para guardar información de renders anteriores: setState durante el render.)
 */
export function useBump(value: number, scope: string | null, enabled: boolean): number {
  const [prev, setPrev] = useState({ value, scope, count: 0 });
  if (prev.value !== value || prev.scope !== scope) {
    const bumped = enabled && prev.scope === scope;
    const next = { value, scope, count: prev.count + (bumped ? 1 : 0) };
    setPrev(next);
    return next.count;
  }
  return prev.count;
}
