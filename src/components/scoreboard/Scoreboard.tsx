import type { Match } from '../../api/types';
import { Card } from '../ui/Card';
import { ScoreboardHeader } from './ScoreboardHeader';
import { ScoreboardMain } from './ScoreboardMain';
import { SetsTable } from './SetsTable';
import { ScoreboardFooter } from './ScoreboardFooter';
import { cn } from '../../lib/cn';

// Resplandor de fondo: amarillo; rojo en directo
const GLOW = "before:pointer-events-none before:absolute before:inset-0 before:content-['']";
const GLOW_COLOR = {
  live: 'before:bg-[radial-gradient(500px_220px_at_50%_0,rgba(255,59,78,.18),transparent_70%)]',
  other: 'before:bg-[radial-gradient(500px_200px_at_50%_0,rgba(255,204,0,.10),transparent_70%)]',
};

/** Marcador completo de un partido */
export function Scoreboard({ match }: { match: Match }) {
  return (
    <Card
      className={cn(
        'relative overflow-hidden p-[clamp(16px,3vw,32px)] fs:flex fs:flex-1 fs:flex-col fs:justify-center',
        GLOW,
        match.status === 'live' ? GLOW_COLOR.live : GLOW_COLOR.other,
      )}
    >
      <ScoreboardHeader match={match} />
      <ScoreboardMain match={match} />
      <SetsTable match={match} />
      <ScoreboardFooter match={match} />
    </Card>
  );
}
