import type { ComponentPropsWithoutRef, ElementType } from 'react';
import { cn } from '../../lib/cn';

type CardProps<T extends ElementType> = { as?: T } & ComponentPropsWithoutRef<T>;

/** Tarjeta con el fondo degradado y el borde de la app */
export function Card<T extends ElementType = 'section'>({ as, className, ...props }: CardProps<T>) {
  const Tag = as || 'section';
  return <Tag className={cn('rounded-card border border-line bg-linear-to-b from-card2 to-card', className)} {...props} />;
}
