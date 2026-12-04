import type { Group } from '../../api/types';
import { useI18n } from '../../i18n/useI18n';

const label = (g: Group) => (g.phase ? `${g.name} — ${g.phase}` : g.name);
const options = (groups: Group[]) => groups.map((g) => <option key={g.id} value={g.id}>{label(g)}</option>);

/** Opciones de grupo: ligas primero y después torneos; los títulos solo si la competición tiene de los dos */
export function GroupOptions({ groups }: { groups: Group[] }) {
  const { t } = useI18n();
  const leagues = groups.filter((g) => g.kind === 'league');
  const tourneys = groups.filter((g) => g.kind === 'tournament');
  if (!leagues.length || !tourneys.length) return options(groups);
  return (
    <>
      <optgroup label={t.filters.leagues}>{options(leagues)}</optgroup>
      <optgroup label={t.filters.tourneys}>{options(tourneys)}</optgroup>
    </>
  );
}
