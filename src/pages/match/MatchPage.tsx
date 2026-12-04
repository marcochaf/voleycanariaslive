import { useLocation } from 'react-router';
import { useMatch } from '../../api/queries';
import { parsePath } from '../../shared/urls';
import { Scoreboard } from '../../components/scoreboard/Scoreboard';
import { ScoreboardTopBar } from '../../components/scoreboard/ScoreboardTopBar';
import { ScoreboardActions } from '../../components/scoreboard/ScoreboardActions';
import { BackLink } from '../../components/scoreboard/BackLink';
import { ErrorBox } from '../../components/ui/ErrorBox';
import { Loading } from '../../components/ui/Loading';
import { useWakeLock } from '../../hooks/useWakeLock';
import { useFullscreen } from '../../hooks/useFullscreen';
import { useShare } from '../../hooks/useShare';
import { useTrackView } from '../../hooks/useTrackView';
import { useCanonicalMatchUrl } from './useCanonicalMatchUrl';
import { useMatchTitle } from './useMatchTitle';
import { backPath } from './backPath';
import { useI18n } from '../../i18n/useI18n';

/** Marcador de un partido (/<idioma>/match/…/{matchId}); se refresca solo mientras se juega */
export function MatchPage() {
  const { t, lang } = useI18n();
  const { pathname } = useLocation();
  const p = parsePath(pathname);
  const id = p.type === 'match' ? p.id : '';
  const { data: match, isLoading } = useMatch(id);
  const share = useShare();
  const fullscreen = useFullscreen();

  useWakeLock(match?.status === 'live');
  useCanonicalMatchUrl(match);
  useMatchTitle(match);
  useTrackView(match ? 'match' : null, match ? { t: match.tournamentId, g: match.groupId, r: match.roundId, m: match.id } : null);

  const back = backPath(match, lang);
  if (isLoading) return <Loading>{t.loading.scoreboard}</Loading>;
  if (!match) return <><ErrorBox message={t.errors.match} /><BackLink to={back} /></>;
  return (
    <>
      <ScoreboardTopBar>
        <BackLink to={back} />
        <ScoreboardActions
          onShare={() => share({ title: `${match.home.name} vs ${match.away.name}`, text: t.scoreboard.shareText })}
          onFullscreen={fullscreen}
        />
      </ScoreboardTopBar>
      <Scoreboard match={match} />
    </>
  );
}
