import { twMerge } from 'tailwind-merge';

/**
 * Une clases de Tailwind ignorando las vacías; si dos chocan (border-line y border-live), gana la última:
 * cn('border-line', live && 'border-live')
 */
export const cn = (...classes: (string | false | null | undefined)[]) => twMerge(classes.filter(Boolean).join(' '));
