import { useI18n } from '../i18n/useI18n';

/** Nombre del equipo, o «Por determinar» si aún no se conoce */
export function useTeamName() {
  const { t } = useI18n();
  return (name: string | null) => name || t.tbdTeam;
}
