import type { useHomeSelection } from '../../hooks/useHomeSelection';
import { Filters } from '../../components/filters/Filters';
import { CategorySelect } from '../../components/filters/CategorySelect';
import { TournamentSelect } from '../../components/filters/TournamentSelect';
import { GroupSelect } from '../../components/filters/GroupSelect';

/** Los tres desplegables conectados a la selección de la portada */
export function HomeFilters({ h }: { h: ReturnType<typeof useHomeSelection> }) {
  return (
    <Filters>
      <CategorySelect categories={h.categories.data} value={h.category?.id ?? ''} onChange={h.setCategory} />
      <TournamentSelect category={h.category} value={h.tournament?.id ?? ''} onChange={h.setTournament} />
      <GroupSelect
        groups={h.tournament ? h.groups.data : undefined}
        loading={h.groups.isLoading}
        error={h.groups.isError}
        value={h.group?.id ?? ''}
        onChange={h.setGroup}
      />
    </Filters>
  );
}
