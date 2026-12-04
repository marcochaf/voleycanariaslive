// Equipos: iniciales para cuando no hay escudo

/** "C.V. Gran Canaria" → "GC" */
export function initials(name: string | null): string {
  return (name || '?')
    .replace(/^(C\.?V\.?|C\.?D\.?|CV|CD|U\.?D\.?|A\.?D\.?)\s+/i, '')
    .split(/\s+/).filter(Boolean).slice(0, 2).map((w) => w[0]).join('').toUpperCase();
}
