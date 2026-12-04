import type { StandingRow } from '../../api/types';

// Columnas numéricas de la clasificación, en orden. Las de puntos a favor/en contra se ocultan en móviles estrechos.
export type StatKey = 'points' | 'played' | 'won' | 'lost' | 'setsFor' | 'setsAgainst' | 'ptsFor' | 'ptsAgainst';

export const COLUMNS: { key: StatKey & keyof StandingRow; narrowHidden?: boolean; strong?: boolean }[] = [
  { key: 'points', strong: true },
  { key: 'played' },
  { key: 'won' },
  { key: 'lost' },
  { key: 'setsFor' },
  { key: 'setsAgainst' },
  { key: 'ptsFor', narrowHidden: true },
  { key: 'ptsAgainst', narrowHidden: true },
];

/** Celdas: mismo relleno y borde en cabecera y cuerpo */
export const CELL = 'border-b border-line px-1.5 py-2.25 text-center max-xs:px-1 max-xs:py-2';
