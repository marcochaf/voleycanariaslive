import type { Group } from '../../api/types';
import { useStandings } from '../../api/queries';
import { StandingsCard } from '../../components/standings/StandingsCard';
import { EmptyState } from '../../components/ui/EmptyState';
import { ErrorBox } from '../../components/ui/ErrorBox';
import { Loading } from '../../components/ui/Loading';
import { useI18n } from '../../i18n/useI18n';

/** Pestaña Clasificación del grupo elegido */
export function StandingsSection({ group }: { group: Group | null }) {
  const { t } = useI18n();
  const standings = useStandings(group?.id ?? null);

  if (!group) return <EmptyState>{t.empty.select}</EmptyState>;
  if (standings.isLoading) return <Loading>{t.loading.standings}</Loading>;
  if (!standings.data) return <ErrorBox message={t.errors.standings} />;
  if (!standings.data.length) return <EmptyState>{t.empty.noStandings}</EmptyState>;
  return <StandingsCard group={group} rows={standings.data} />;
}
