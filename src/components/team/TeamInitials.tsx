import { initials } from '../../lib/team';
import { cn } from '../../lib/cn';
import { INITIALS_TEXT, LOGO_BOX, type LogoSize } from './logoSizes';

/** Círculo con las iniciales del equipo, cuando no hay escudo */
export function TeamInitials({ name, size }: { name: string | null; size: LogoSize }) {
  return (
    <span className={cn('inline-grid shrink-0 place-items-center rounded-full bg-linear-135 from-accent2 to-[#0d47a1] font-extrabold text-white', LOGO_BOX[size], INITIALS_TEXT[size])}>
      {initials(name)}
    </span>
  );
}
