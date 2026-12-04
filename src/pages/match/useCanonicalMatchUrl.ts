import { useEffect } from 'react';
import { useLocation, useNavigate } from 'react-router';
import type { Match } from '../../api/types';
import { matchPath } from '../../shared/urls';
import { useI18n } from '../../i18n/useI18n';

/** Corrige el texto de la URL del partido si se llegó con uno antiguo o incompleto */
export function useCanonicalMatchUrl(match: Match | undefined) {
  const { lang } = useI18n();
  const { pathname } = useLocation();
  const navigate = useNavigate();
  const canonical = match ? matchPath(lang, match.home.name || '', match.away.name || '', match.id) : null;
  useEffect(() => {
    if (canonical && canonical !== pathname) navigate(canonical, { replace: true, preventScrollReset: true });
  }, [canonical, pathname, navigate]);
}
