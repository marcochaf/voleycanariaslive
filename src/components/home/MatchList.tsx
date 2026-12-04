import { Fragment } from 'react';
import type { Match } from '../../api/types';
import { MatchCard } from '../match-card/MatchCard';
import { DayHeader } from './DayHeader';

/** Partidos de una jornada agrupados por día (una jornada puede repartirse en varios) */
export function MatchList({ matches }: { matches: Match[] }) {
  return (
    <>
      {matches.map((m, i) => (
        <Fragment key={m.id}>
          {m.date !== matches[i - 1]?.date && <DayHeader date={m.date} first={i === 0} />}
          <MatchCard match={m} />
        </Fragment>
      ))}
    </>
  );
}
