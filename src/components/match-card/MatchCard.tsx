import { Link } from 'react-router';
import type { Match } from '../../api/types';
import { Card } from '../ui/Card';
import { MatchMeta } from './MatchMeta';
import { MatchTeamRow } from './MatchTeamRow';
import { MatchFoot } from './MatchFoot';
import { showsScore, winnerOf } from '../../lib/match';
import { useFavorites } from '../../hooks/useFavorites';
import { useI18n } from '../../i18n/useI18n';
import { matchPath } from '../../shared/urls';
import { cn } from '../../lib/cn';

const LIVE = 'border-live/60 shadow-[0_0_0_1px_rgba(255,59,78,.25),0_8px_30px_-12px_rgba(255,59,78,.5)]';
const FAV_BG = 'bg-card from-accent/22 to-accent/10';
const FAV_BORDER = 'border-accent shadow-[0_0_0_1px_rgba(255,204,0,.35),0_8px_30px_-12px_rgba(255,204,0,.45)]';

/** Tarjeta de un partido en la lista de la jornada; lleva al marcador */
export function MatchCard({ match }: { match: Match }) {
  const { lang } = useI18n();
  const { isFav } = useFavorites();
  const win = winnerOf(match);
  const score = showsScore(match);
  const favHome = isFav(match.home.id), favAway = isFav(match.away.id);
  return (
    <Card
      as={Link}
      to={matchPath(lang, match.home.name || '', match.away.name || '', match.id)}
      className={cn(
        'block px-3.5 py-3 no-underline transition-[transform,border-color] duration-150 hover:-translate-y-0.5 hover:border-accent2',
        (favHome || favAway) && FAV_BG,
        // En directo mantiene el borde rojo aunque juegue un favorito
        match.status === 'live' ? LIVE : (favHome || favAway) && FAV_BORDER,
      )}
    >
      <MatchMeta match={match} />
      <div>
        <MatchTeamRow team={match.home} winner={win === 'home'} fav={favHome} sets={score ? match.setsHome : null} />
        <MatchTeamRow team={match.away} winner={win === 'away'} fav={favAway} sets={score ? match.setsAway : null} />
      </div>
      <MatchFoot match={match} />
    </Card>
  );
}
