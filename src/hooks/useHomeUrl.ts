// La URL, el título y las estadísticas reflejan siempre lo que se ve en la portada (pestaña, grupo y jornada)
import { useEffect } from 'react';
import { useLocation, useNavigate } from 'react-router';
import type { Group, Round, Tournament } from '../api/types';
import { homeView, type Tab } from '../lib/selection';
import { setLastHome } from '../lib/lastHome';
import { FED } from '../lib/federation';
import { useDocumentTitle } from './useDocumentTitle';
import { useTrackView } from './useTrackView';
import { useI18n } from '../i18n/useI18n';
import { targetKey } from './useUrlSelection';

interface Args {
  ready: boolean;
  tab: Tab;
  tournament: Tournament | null;
  group: Group | null;
  round: Round | null;
  /** Marca la URL que se va a escribir como ya aplicada (ver useUrlSelection) */
  markApplied: (key: string | null) => void;
}

export function useHomeUrl({ ready, tab, tournament, group, round, markApplied }: Args) {
  const { lang } = useI18n();
  const { pathname } = useLocation();
  const navigate = useNavigate();
  const view = homeView(lang, FED.siteName, tab, tournament, group, round);
  const key = view.view === 'calendar' ? targetKey({ type: 'calendar', id: round!.id })
    : view.view === 'standings' ? targetKey({ type: 'standings', id: group!.id })
    : null;

  useEffect(() => {
    if (!ready) return;
    setLastHome(view.path);
    if (view.path !== pathname) {
      markApplied(key);
      navigate(view.path, { replace: true, preventScrollReset: true });
    }
  }, [ready, view.path, pathname]); // eslint-disable-line react-hooks/exhaustive-deps

  useDocumentTitle(ready ? view.title : FED.siteName);
  useTrackView(ready ? view.view : null, view.ids);
}
