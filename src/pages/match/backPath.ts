import type { Match } from '../../api/types';
import type { Lang } from '../../shared/i18n';
import { calendarPath, homePath, withLang } from '../../shared/urls';
import { getLastHome } from '../../lib/lastHome';

/** A dónde vuelve «‹ Partidos»: la última portada vista o, si se entró directo, la jornada del partido */
export function backPath(match: Match | undefined, lang: Lang): string {
  const last = getLastHome();
  if (last) return withLang(last, lang);
  if (match?.roundId) return calendarPath(lang, match.tournament, match.group, match.roundId);
  return homePath(lang);
}
