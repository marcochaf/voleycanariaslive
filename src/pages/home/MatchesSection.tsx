import type { UseQueryResult } from '@tanstack/react-query';
import type { Group, Round } from '../../api/types';
import { useMatchesOfRound } from '../../api/queries';
import { ListGrid } from '../../components/home/ListGrid';
import { MatchList } from '../../components/home/MatchList';
import { EmptyState } from '../../components/ui/EmptyState';
import { ErrorBox } from '../../components/ui/ErrorBox';
import { Loading } from '../../components/ui/Loading';
import { useI18n } from '../../i18n/useI18n';

interface Props {
  group: Group | null;
  rounds: UseQueryResult<Round[]>;
  round: Round | null;
}

/** Pestaña Partidos: los de la jornada elegida (se refrescan solos en la jornada del día) */
export function MatchesSection({ group, rounds, round }: Props) {
  const { t } = useI18n();
  const matches = useMatchesOfRound(round?.id ?? null);

  if (!group) return <EmptyState>{t.empty.selectMatches}</EmptyState>;
  if (rounds.isLoading) return <Loading>{t.loading.rounds}</Loading>;
  if (rounds.isError) return <ErrorBox message={t.errors.rounds} />;
  if (!rounds.data?.length) return <EmptyState>{t.empty.noRounds}</EmptyState>;
  if (matches.isLoading) return <Loading>{t.loading.matches}</Loading>;
  // Si falla un refresco se siguen enseñando los últimos datos
  if (!matches.data) return <ErrorBox message={t.errors.matches} />;
  if (!matches.data.length) return <EmptyState>{t.empty.noMatches}</EmptyState>;
  return <ListGrid><MatchList matches={matches.data} /></ListGrid>;
}
