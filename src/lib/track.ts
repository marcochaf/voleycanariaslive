// Estadísticas anónimas: avisa al Worker de cada vista abierta (jornada, clasificación o partido).
// Solo se envían identificadores de competición, grupo, jornada y partido: nada que identifique al usuario.
export type TrackedView = 'calendar' | 'standings' | 'match';
export interface TrackIds { t: string | null; g?: string | null; r?: string | null; m?: string | null }

let lastTracked = '';

export function trackView(view: TrackedView, ids: TrackIds) {
  const key = `${view}:${ids.t}:${ids.g || ''}:${ids.r || ''}:${ids.m || ''}`;
  if (key === lastTracked || !ids.t) return; // misma vista (refrescos, cambios de URL sin cambiar de vista)
  lastTracked = key;
  try {
    navigator.sendBeacon?.('/api/view', JSON.stringify({ v: view, ...ids }));
  } catch {}
}
