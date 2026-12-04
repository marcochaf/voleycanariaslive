import type { Match } from '../../api/types';
import { bigScore } from '../../lib/match';
import { useBump } from '../../hooks/useBump';
import { cn } from '../../lib/cn';

const NUM = 'inline-block min-w-[1.2ch] text-[clamp(56px,15vw,180px)] [text-shadow:0_6px_30px_rgba(0,0,0,.4)] portrait-sm:justify-self-center portrait-sm:text-[clamp(64px,22vw,120px)]';

/**
 * Números grandes: puntos del set en juego (o sets ganados si no hay directo).
 * Cada punto nuevo del mismo set se anima (la key reinicia la animación).
 * En el móvil en vertical el contenedor desaparece (contents) y cada número va bajo su equipo.
 */
export function BigScore({ match }: { match: Match }) {
  const { home, away } = bigScore(match);
  const live = match.status === 'live';
  const set = match.current?.id ?? null;
  const bumpHome = useBump(home, set, live);
  const bumpAway = useBump(away, set, live);
  return (
    <div className="flex items-center justify-center gap-[clamp(4px,1.5vw,16px)] leading-none font-extrabold tabular-nums portrait-sm:contents">
      <span key={`h${bumpHome}`} className={cn(NUM, bumpHome > 0 && 'animate-bump', 'portrait-sm:[grid-area:nh]')}>{home}</span>
      <span className="-translate-y-[6%] text-[clamp(36px,8vw,100px)] text-muted portrait-sm:[grid-area:sep] portrait-sm:self-center portrait-sm:text-[clamp(40px,12vw,72px)]">:</span>
      <span key={`a${bumpAway}`} className={cn(NUM, bumpAway > 0 && 'animate-bump', 'portrait-sm:[grid-area:na]')}>{away}</span>
    </div>
  );
}
