// Constantes compartidas por los módulos del Worker
export const API = 'https://api.leverade.com';
// La federación (identificador en Clupik, zona horaria, nombre…) depende del dominio: src/shared/federations.ts
// Nos identificamos ante Clupik/Leverade en todas las consultas
export const UA = 'VoleyCanariasLive/1.0 (+https://voleycanariaslive.stream)';
// Caché de las consultas propias del Worker (metadatos y sitemap)
export const API_CACHE_S = 120;
export const SITEMAP_CACHE_S = 6 * 3600;
