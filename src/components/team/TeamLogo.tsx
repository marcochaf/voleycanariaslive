import { useState } from 'react';
import type { Team } from '../../api/types';
import { cn } from '../../lib/cn';
import { TeamInitials } from './TeamInitials';
import { LOGO_BOX, type LogoSize } from './logoSizes';

/** Escudo del equipo; si no tiene o no carga, sus iniciales */
export function TeamLogo({ team, size = 'md' }: { team: Pick<Team, 'name' | 'logo'>; size?: LogoSize }) {
  const [failed, setFailed] = useState(false);
  if (!team.logo || failed) return <TeamInitials name={team.name} size={size} />;
  return (
    <img
      className={cn('shrink-0 rounded-full bg-white object-cover', LOGO_BOX[size])}
      src={team.logo}
      alt=""
      loading="lazy"
      onError={() => setFailed(true)}
    />
  );
}
