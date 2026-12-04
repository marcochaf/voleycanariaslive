import { describe, expect, it } from 'vitest';
import { calendarPath, matchPath, parsePath, roundLabel, slugify, standingsPath, withLang } from './urls';

describe('slugify', () => {
  it('quita acentos y símbolos', () => {
    expect(slugify('Superliga Femenina [2] 2026/27')).toBe('superliga-femenina-2-2026-27');
    expect(slugify('Pabellón Ángel Ruiz')).toBe('pabellon-angel-ruiz');
  });
  it('nunca devuelve vacío', () => {
    expect(slugify('')).toBe('-');
    expect(slugify(null)).toBe('-');
  });
});

describe('rutas', () => {
  it('llevan el idioma y segmentos en inglés', () => {
    expect(calendarPath('es', 'Liga A', 'Grupo 1', '9')).toBe('/es/calendar/liga-a/grupo-1/9');
    expect(standingsPath('en', 'Liga A', 'Grupo 1', '8')).toBe('/en/standings/liga-a/grupo-1/8');
    expect(matchPath('es', 'CV Uno', 'CV Dos', '7')).toBe('/es/match/cv-uno-vs-cv-dos/7');
  });
});

describe('parsePath', () => {
  it('reconoce cada página, con cualquier texto antes del ID', () => {
    expect(parsePath('/es/calendar/x/y/123')).toEqual({ type: 'calendar', lang: 'es', id: '123' });
    expect(parsePath('/en/standings/123/')).toEqual({ type: 'standings', lang: 'en', id: '123' });
    expect(parsePath('/en/match/a-vs-b/5')).toEqual({ type: 'match', lang: 'en', id: '5' });
  });
  it('portada, raíz y rutas desconocidas', () => {
    expect(parsePath('/')).toEqual({ type: 'root' });
    expect(parsePath('/es')).toEqual({ type: 'home', lang: 'es' });
    expect(parsePath('/en/')).toEqual({ type: 'home', lang: 'en' });
    expect(parsePath('/es/nada')).toEqual({ type: 'unknown', lang: 'es' });
    expect(parsePath('/assets/index.js')).toEqual({ type: 'unknown', lang: null });
    expect(parsePath('/fr/match/1')).toEqual({ type: 'unknown', lang: null });
  });
  it('las URLs antiguas sin idioma se reconocen como legacy en español', () => {
    expect(parsePath('/partido/a-vs-b/5')).toEqual({ type: 'match', lang: 'es', id: '5', legacy: true });
    expect(parsePath('/calendario/1')).toEqual({ type: 'calendar', lang: 'es', id: '1', legacy: true });
    expect(parsePath('/clasificacion/x/y/2')).toEqual({ type: 'standings', lang: 'es', id: '2', legacy: true });
  });
});

describe('withLang', () => {
  it('cambia solo el prefijo', () => {
    expect(withLang('/es/match/a-vs-b/5', 'en')).toBe('/en/match/a-vs-b/5');
    expect(withLang('/en', 'es')).toBe('/es');
    expect(withLang('/', 'en')).toBe('/en');
  });
});

describe('roundLabel', () => {
  it('traduce las jornadas numéricas', () => {
    expect(roundLabel('3', 'es')).toBe('Jornada 3');
    expect(roundLabel('3', 'en')).toBe('Matchday 3');
    expect(roundLabel('Final', 'en')).toBe('Final');
  });
});
