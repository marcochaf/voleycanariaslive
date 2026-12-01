// Consultas SQL a Workers Analytics Engine (estadísticas de visitas).
// Necesita CF_ACCOUNT_ID (variable) y CF_API_TOKEN (secreto con permiso «Account Analytics: Read»).
export const STATS_DATASET = 'voley_canarias_live';

export async function sql(env, query) {
  const res = await fetch(`https://api.cloudflare.com/client/v4/accounts/${env.CF_ACCOUNT_ID}/analytics_engine/sql`, {
    method: 'POST',
    headers: { Authorization: `Bearer ${env.CF_API_TOKEN}` },
    body: `${query} FORMAT JSON`,
  });
  if (!res.ok) throw new Error(`Analytics Engine ${res.status}: ${(await res.text()).slice(0, 300)}`);
  return (await res.json()).data || [];
}
