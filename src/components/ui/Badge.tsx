import type { ReactNode } from 'react';
import { cn } from '../../lib/cn';

/** Etiqueta redondeada en mayúsculas */
export function Badge({ size = 'md', className, children }: { size?: 'md' | 'lg'; className?: string; children: ReactNode }) {
  return (
    <span
      className={cn(
        'inline-flex items-center gap-1.5 rounded-full border border-line bg-bg2 font-bold tracking-[.6px] text-muted uppercase',
        size === 'lg' ? 'px-3 py-1.5 text-xs' : 'px-2.25 py-1 text-[11px]',
        className,
      )}
    >
      {children}
    </span>
  );
}
