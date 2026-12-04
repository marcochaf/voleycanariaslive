// Estado de la portada: lo elegido (guardado entre visitas) y lo que se muestra (resuelto con los datos).
import { useCallback, useEffect, useState } from 'react';
import { useCategories, useGroups, useRounds } from '../api/queries';
import {
  loadSelection, resolveCategory, resolveGroup, resolveRound, resolveTournament, saveSelection, type Selection, type Tab,
} from '../lib/selection';
import { useUrlSelection, type UrlTarget } from './useUrlSelection';

export function useHomeSelection(target: UrlTarget | null) {
  const [sel, setSel] = useState<Selection>(loadSelection);
  const patch = useCallback((p: Partial<Selection>) => setSel((s) => ({ ...s, ...p })), []);
  const url = useUrlSelection(target, patch);

  const categories = useCategories();
  const category = resolveCategory(categories.data, sel);
  const tournament = resolveTournament(category, sel);
  const groups = useGroups(tournament?.id ?? null);
  const group = resolveGroup(groups.data, sel);
  const rounds = useRounds(group?.id ?? null);
  const round = resolveRound(rounds.data, sel);

  // Todo lo necesario para decidir qué se ve ya ha llegado (o ha fallado)
  const settled = !url.pending && !!categories.data && !groups.isLoading && !rounds.isLoading;

  useEffect(() => {
    if (settled) saveSelection({ catId: category?.id, tournamentId: tournament?.id, groupId: group?.id, tab: sel.tab });
  }, [settled, category?.id, tournament?.id, group?.id, sel.tab]);

  // Al cambiar un desplegable se fija lo que se ve hasta ese nivel y se olvida lo de debajo
  const pinned = { catId: category?.id ?? sel.catId, tournamentId: tournament?.id, groupId: group?.id };
  const actions = {
    setCategory: (catId: string) => patch({ catId, tournamentId: undefined, groupId: undefined, roundId: undefined }),
    setTournament: (tournamentId: string) => patch({ catId: pinned.catId, tournamentId, groupId: undefined, roundId: undefined }),
    setGroup: (groupId: string) => patch({ ...pinned, groupId, roundId: undefined }),
    setRound: (roundId: string) => patch({ ...pinned, roundId }),
    setTab: (tab: Tab) => patch({ ...pinned, roundId: round?.id, tab }),
  };

  return {
    tab: sel.tab,
    categories, category, tournament, groups, group, rounds, round,
    settled,
    markUrlApplied: url.markApplied,
    ...actions,
  };
}
