import { useLocation } from 'react-router';
import { parsePath } from '../../shared/urls';
import { useHomeSelection } from '../../hooks/useHomeSelection';
import { useHomeUrl } from '../../hooks/useHomeUrl';
import type { UrlTarget } from '../../hooks/useUrlSelection';
import { HomeFilters } from './HomeFilters';
import { MatchesSection } from './MatchesSection';
import { StandingsSection } from './StandingsSection';
import { HomeTabs } from '../../components/home/HomeTabs';
import { RoundNav } from '../../components/round/RoundNav';
import { ErrorBox } from '../../components/ui/ErrorBox';
import { useI18n } from '../../i18n/useI18n';

/** Jornada o clasificación que pide la URL (/<idioma>/calendar/…/{roundId}, /<idioma>/standings/…/{groupId}) */
function urlTarget(pathname: string): UrlTarget | null {
  const p = parsePath(pathname);
  return p.type === 'calendar' || p.type === 'standings' ? { type: p.type, id: p.id } : null;
}

/** Portada: filtros, pestañas y partidos de la jornada o clasificación del grupo */
export function HomePage() {
  const { t } = useI18n();
  const { pathname } = useLocation();
  const h = useHomeSelection(urlTarget(pathname));
  useHomeUrl({ ready: h.settled, tab: h.tab, tournament: h.tournament, group: h.group, round: h.round, markApplied: h.markUrlApplied });

  if (h.categories.isError) return <><HomeFilters h={h} /><ErrorBox message={t.errors.categories} /></>;
  const rounds = h.rounds.data ?? [];
  const showRounds = h.tab === 'matches' && !!h.group && rounds.length > 0;
  return (
    <>
      <HomeFilters h={h} />
      {h.group && <HomeTabs tab={h.tab} onChange={h.setTab} />}
      {showRounds && <RoundNav rounds={rounds} current={h.round} onChange={h.setRound} />}
      <div className={showRounds ? '' : 'mt-4'}>
        {h.tab === 'matches'
          ? <MatchesSection group={h.group} rounds={h.rounds} round={h.round} />
          : <StandingsSection group={h.group} />}
      </div>
    </>
  );
}
