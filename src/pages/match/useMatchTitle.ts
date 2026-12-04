import type { Match } from '../../api/types';
import { pageTitles } from '../../shared/urls';
import { FED } from '../../lib/federation';
import { useDocumentTitle } from '../../hooks/useDocumentTitle';
import { useTeamName } from '../../hooks/useTeamName';
import { useI18n } from '../../i18n/useI18n';

/** Título de la pestaña: en directo, el tanteo del set ("12-9 · Local vs Visitante") */
export function useMatchTitle(match: Match | undefined) {
  const { lang } = useI18n();
  const teamName = useTeamName();
  let title: string | null = null;
  if (match) {
    const home = teamName(match.home.name), away = teamName(match.away.name);
    const cur = match.status === 'live' ? match.current : null;
    title = cur
      ? `${cur.home ?? 0}-${cur.away ?? 0} · ${home} vs ${away}`
      : pageTitles(lang, FED.siteName).match(home, away, match.tournament);
  }
  useDocumentTitle(title);
}
