// Tipos mínimos de JSON:API y resolución de relaciones con `included`

export interface Resource {
  type: string;
  id: string;
  attributes: Record<string, any>;
  relationships?: Record<string, { data?: Ref | Ref[] | null }>;
  meta?: Record<string, any>;
}
export interface Ref { type: string; id: string }

export interface JsonApiDoc {
  data: Resource[];
  included?: Resource[];
  links?: { next?: string | null };
  meta?: Record<string, any>;
}

export type RelFn = {
  (res: Resource | null | undefined, name: string): Resource | null;
  many(res: Resource | null | undefined, name: string): Resource[];
};

/** Indexa `included` por "tipo:id" y devuelve una función para resolver relaciones */
export function relations(doc: Pick<JsonApiDoc, 'included'>): RelFn {
  const idx = new Map<string, Resource>();
  for (const r of doc.included || []) idx.set(`${r.type}:${r.id}`, r);
  const one = ((res, name) => {
    const d = res?.relationships?.[name]?.data;
    if (!d || Array.isArray(d)) return null;
    return idx.get(`${d.type}:${d.id}`) || null;
  }) as RelFn;
  one.many = (res, name) => {
    const d = res?.relationships?.[name]?.data;
    if (!Array.isArray(d)) return [];
    return d.map((x) => idx.get(`${x.type}:${x.id}`)).filter((x): x is Resource => !!x);
  };
  return one;
}
