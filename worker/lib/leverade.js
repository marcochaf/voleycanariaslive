// Consultas del propio Worker a la API de Clupik/Leverade (metadatos SEO y sitemap)
import { API, UA, API_CACHE_S } from '../config.js';

export async function api(path) {
  // Sin Accept de JSON:API la API responde 415
  const res = await fetch(API + path, { headers: { Accept: 'application/vnd.api+json', 'User-Agent': UA }, cf: { cacheTtl: API_CACHE_S, cacheEverything: true } });
  if (!res.ok) throw new Error(`API ${res.status}`);
  return res.json();
}

/** Recorre la paginación (page[size] máx. 100) y devuelve { data, included } de todas las páginas */
export async function apiAllDoc(path) {
  const sep = path.includes('?') ? '&' : '?';
  let page = 1, data = [], included = [];
  for (;;) {
    const doc = await api(`${path}${sep}page[size]=100&page[number]=${page}`);
    data = data.concat(doc.data || []);
    included = included.concat(doc.included || []);
    if (!doc.links?.next || (doc.data || []).length < 100) return { data, included };
    page++;
  }
}

/** Como apiAllDoc, pero solo los datos */
export async function apiAll(path) {
  return (await apiAllDoc(path)).data;
}

/** Resuelve las relaciones JSON:API de un documento usando `included` */
export function relations(doc) {
  const idx = new Map((doc.included || []).map((r) => [`${r.type}:${r.id}`, r]));
  return (res, name) => {
    const d = res?.relationships?.[name]?.data;
    if (Array.isArray(d)) return d.map((x) => idx.get(`${x.type}:${x.id}`)).filter(Boolean);
    return d ? idx.get(`${d.type}:${d.id}`) || null : null;
  };
}
