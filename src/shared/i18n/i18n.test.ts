import { describe, expect, it } from 'vitest';
import { MESSAGES, pickLang } from './index';

describe('pickLang', () => {
  it('elige el primero de los nuestros según la prioridad', () => {
    expect(pickLang('en-US,en;q=0.9,es;q=0.8')).toBe('en');
    expect(pickLang('fr-FR,fr;q=0.9,es;q=0.8,en;q=0.5')).toBe('es');
    expect(pickLang('de;q=0.9,en;q=0.95')).toBe('en');
    expect(pickLang(['en-GB', 'es'])).toBe('en');
  });
  it('español si no hay ninguno', () => {
    expect(pickLang('fr')).toBe('es');
    expect(pickLang('')).toBe('es');
    expect(pickLang(null)).toBe('es');
  });
});

describe('textos', () => {
  // Comprueba que no falta ninguna clave en inglés (el tipo lo exige, esto lo vigila también en tiempo de ejecución)
  const keys = (o: object, prefix = ''): string[] =>
    Object.entries(o).flatMap(([k, v]) => (v && typeof v === 'object' && !Array.isArray(v) ? keys(v, `${prefix}${k}.`) : [`${prefix}${k}`]));
  it('es y en tienen las mismas claves', () => {
    expect(keys(MESSAGES.en).sort()).toEqual(keys(MESSAGES.es).sort());
  });
});
