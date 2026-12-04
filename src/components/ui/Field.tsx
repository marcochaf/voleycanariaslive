import type { ReactNode } from 'react';

/** Etiqueta pequeña en mayúsculas encima de un control */
export function Field({ label, children }: { label: string; children: ReactNode }) {
  return (
    <label className="grid min-w-0 gap-1.5 text-xs tracking-[.6px] text-muted uppercase">
      <span>{label}</span>
      {children}
    </label>
  );
}
