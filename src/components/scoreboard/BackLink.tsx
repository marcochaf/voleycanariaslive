import { Link } from 'react-router';
import { useI18n } from '../../i18n/useI18n';

/** «‹ Partidos»: vuelve a la jornada o clasificación de la que se vino */
export function BackLink({ to }: { to: string }) {
  const { t } = useI18n();
  return <Link to={to} className="py-2 font-semibold text-muted no-underline hover:text-ink fs:hidden">{t.scoreboard.back}</Link>;
}
