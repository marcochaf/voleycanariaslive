import { Link } from 'react-router';
import { FED } from '../../lib/federation';
import { homePath } from '../../shared/urls';
import { useI18n } from '../../i18n/useI18n';

/** Logotipo y nombre de la federación; lleva a la portada */
export function Brand() {
  const { lang } = useI18n();
  return (
    <Link to={homePath(lang)} className="inline-flex items-center gap-2.5 text-lg font-semibold tracking-[.2px] no-underline">
      <img src="/icons/icon.svg" alt="" width={32} height={32} />
      <span>{FED.brand[0]} <b className="text-accent">{FED.brand[1]}</b></span>
    </Link>
  );
}
