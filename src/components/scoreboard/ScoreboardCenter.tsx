import type { Match } from '../../api/types';
import { BigScore } from './BigScore';
import { ScheduledTime } from './ScheduledTime';
import { ScoreLabel } from './ScoreLabel';
import { VenueLink } from './VenueLink';
import { showsBigScore } from '../../lib/match';

/** Columna central: tanteo (u hora si no se ha jugado), etiqueta y, por jugar, el pabellón */
export function ScoreboardCenter({ match }: { match: Match }) {
  return (
    <div className="text-center portrait-sm:contents">
      {showsBigScore(match) ? <BigScore match={match} /> : <ScheduledTime match={match} />}
      <ScoreLabel match={match} />
      {match.status === 'scheduled' && match.facility && (
        // Bajo la fecha, sin ensanchar la columna central
        <VenueLink
          facility={match.facility}
          className="mx-auto mt-2 block max-w-[30ch] portrait-sm:col-span-full portrait-sm:row-start-4 portrait-sm:mt-0 portrait-sm:text-center"
        />
      )}
    </div>
  );
}
