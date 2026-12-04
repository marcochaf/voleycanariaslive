import type { ComponentPropsWithoutRef } from 'react';
import { cn } from '../../lib/cn';

/** Botón redondo con un icono; label es el texto para lectores de pantalla y el tooltip */
export function IconButton({ label, className, ...props }: ComponentPropsWithoutRef<'button'> & { label: string }) {
  return (
    <button
      type="button"
      aria-label={label}
      title={label}
      className={cn('grid size-10 place-items-center rounded-full border border-line bg-card text-[22px] leading-none hover:border-accent2 disabled:opacity-30 disabled:hover:border-line', className)}
      {...props}
    />
  );
}
