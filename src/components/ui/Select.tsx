import type { ComponentPropsWithoutRef } from 'react';
import { cn } from '../../lib/cn';

/** Desplegable de los filtros */
export function Select({ className, ...props }: ComponentPropsWithoutRef<'select'>) {
  return (
    <select
      className={cn(
        'select-chevron w-full min-w-0 appearance-none truncate rounded-[10px] border border-line bg-bg2 py-3 pr-8.5 pl-3 text-[15px] tracking-normal text-ink normal-case',
        'focus:outline-2 focus:outline-offset-1 focus:outline-accent2 disabled:opacity-50',
        className,
      )}
      {...props}
    />
  );
}
