import { useFavorites } from '../../hooks/useFavorites';
import { useI18n } from '../../i18n/useI18n';

/** Estrella para marcar un equipo como favorito */
export function FavButton({ teamId, teamName }: { teamId: string; teamName: string }) {
  const { isFav, toggle } = useFavorites();
  const { t } = useI18n();
  const on = isFav(teamId);
  return (
    <button
      type="button"
      aria-pressed={on}
      aria-label={t.fav.aria(teamName)}
      title={t.fav.title}
      onClick={(e) => { e.preventDefault(); toggle(teamId); }}
      className={on ? '-my-0.5 shrink-0 p-0.5 text-[17px] leading-none text-accent' : '-my-0.5 shrink-0 p-0.5 text-[17px] leading-none text-muted hover:text-ink'}
    >
      {on ? '★' : '☆'}
    </button>
  );
}
