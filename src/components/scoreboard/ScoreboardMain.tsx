import type { Match } from '../../api/types';
import { ScoreboardTeam } from './ScoreboardTeam';
import { ScoreboardCenter } from './ScoreboardCenter';
import { winnerOf } from '../../lib/match';

// Móvil en vertical: cada nombre encima de su puntuación, a media pantalla por equipo
// (la columna central y el tanteo se «disuelven» con display: contents para colocar sus hijos en esta rejilla)
const PORTRAIT = "portrait-sm:items-start portrait-sm:gap-x-3 portrait-sm:gap-y-2 portrait-sm:[grid-template-areas:'home_._away'_'nh_sep_na'_'label_label_label']";

/** Local · tanteo · visitante */
export function ScoreboardMain({ match }: { match: Match }) {
  const win = winnerOf(match);
  const live = match.status === 'live';
  return (
    <div className={`relative my-[clamp(20px,4vw,40px)] grid grid-cols-[minmax(0,1fr)_auto_minmax(0,1fr)] items-center gap-[clamp(8px,3vw,40px)] ${PORTRAIT}`}>
      <ScoreboardTeam team={match.home} side="home" winner={win === 'home'} liveSets={live ? match.setsHome : null} />
      <ScoreboardCenter match={match} />
      <ScoreboardTeam team={match.away} side="away" winner={win === 'away'} liveSets={live ? match.setsAway : null} />
    </div>
  );
}
