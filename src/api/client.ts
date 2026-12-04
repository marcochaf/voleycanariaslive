// Cliente mínimo de la API pública de Clupik/Leverade (JSON:API, CORS abierto, sin autenticación).
// Nota: el detalle /matches/{id} exige login, pero el listado /matches?filter=id:{id} es público.
// Las consultas van por nuestro Worker (/api/…), que las comparte entre usuarios con caché;
// si el Worker falla (p. ej. cupo diario del plan gratuito agotado) se consulta la API directamente.
import type { JsonApiDoc } from './jsonapi';
import type { RequestOptions } from './types';

export const API = 'https://api.leverade.com';
const PROXY = '/api';
const PROXY_RETRY_MS = 10 * 60 * 1000;
let proxyDownUntil = 0;

export async function get(path: string, { signal }: RequestOptions = {}): Promise<JsonApiDoc> {
  // Sin cache: 'no-store': el Worker marca cada respuesta con max-age igual a su TTL,
  // así que la caché del navegador nunca devuelve datos más viejos que eso
  let res: Response | null = null;
  if (Date.now() >= proxyDownUntil) {
    try {
      res = await fetch(PROXY + path, { signal });
    } catch (e) {
      if ((e as Error).name === 'AbortError') throw e;
    }
    if (!res || res.status === 429 || res.status >= 500) {
      proxyDownUntil = Date.now() + PROXY_RETRY_MS;
      res = null;
    }
  }
  res ||= await fetch(API + path, { signal });
  if (!res.ok) throw new Error(`API ${res.status}`);
  return res.json();
}

/** Recorre la paginación (page[size] máx. 100) */
export async function getAll(path: string, opts?: RequestOptions): Promise<Required<Pick<JsonApiDoc, 'data' | 'included'>>> {
  const sep = path.includes('?') ? '&' : '?';
  let page = 1;
  const data: JsonApiDoc['data'] = [];
  const included: NonNullable<JsonApiDoc['included']> = [];
  for (;;) {
    const doc = await get(`${path}${sep}page[size]=100&page[number]=${page}`, opts);
    data.push(...(doc.data || []));
    included.push(...(doc.included || []));
    if (!doc.links?.next || (doc.data || []).length < 100) break;
    page++;
  }
  return { data, included };
}
