import { useEffect } from 'react';
import { trackView, type TrackedView, type TrackIds } from '../lib/track';

/** Cuenta una vista en las estadísticas anónimas cuando cambian los IDs (no en cada refresco) */
export function useTrackView(view: TrackedView | null, ids: TrackIds | null) {
  const key = ids ? `${ids.t}:${ids.g || ''}:${ids.r || ''}:${ids.m || ''}` : '';
  useEffect(() => {
    if (view && ids) trackView(view, ids);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [view, key]);
}
