import type { ComponentPropsWithoutRef } from 'react';
import { cn } from '../../lib/cn';

/** Botón de texto con borde */
export function Button({ className, ...props }: ComponentPropsWithoutRef<'button'>) {
  return <button type="button" className={cn('rounded-[10px] border border-line bg-card2 px-4.5 py-2.5', className)} {...props} />;
}
