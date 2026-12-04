// Al abrir /<idioma>/calendar/…/{roundId} o /<idioma>/standings/…/{groupId}, la URL manda sobre la última
// selección guardada: se pregunta a la API a qué grupo y competición pertenece y se aplica.
// Las URLs que escribe la propia portada (useHomeUrl) se marcan como aplicadas para no volver a consultarlas.
import { useEffect, useState } from 'react';
import { useGroupContext, useRoundContext } from '../api/queries';
import type { Selection } from '../lib/selection';

export interface UrlTarget { type: 'calendar' | 'standings'; id: string }

export const targetKey = (t: UrlTarget | null) => (t ? `${t.type}:${t.id}` : null);

export function useUrlSelection(target: UrlTarget | null, apply: (patch: Partial<Selection>) => void) {
  const key = targetKey(target);
  const [applied, setApplied] = useState<string | null>(null);
  const pending = key !== null && key !== applied;

  const round = useRoundContext(pending && target!.type === 'calendar' ? target!.id : null);
  const group = useGroupContext(pending && target!.type === 'standings' ? target!.id : null);
  const query = target?.type === 'calendar' ? round : group;

  useEffect(() => {
    if (!pending) return;
    if (query.isSuccess) {
      // catId vacío: la categoría se deduce de la competición
      if (target!.type === 'calendar') {
        const c = round.data!;
        apply({ catId: undefined, tournamentId: c.tournamentId ?? undefined, groupId: c.groupId ?? undefined, roundId: target!.id, tab: 'matches' });
      } else {
        apply({ catId: undefined, tournamentId: group.data!.tournamentId ?? undefined, groupId: target!.id, roundId: undefined, tab: 'standings' });
      }
    } else if (!query.isError) {
      return; // aún cargando
    }
    // Si falla (enlace roto o antiguo) seguimos con la última selección guardada
    setApplied(key);
  }, [pending, key, query.isSuccess, query.isError]); // eslint-disable-line react-hooks/exhaustive-deps

  return { pending, markApplied: setApplied };
}
