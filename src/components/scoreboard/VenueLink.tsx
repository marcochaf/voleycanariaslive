import type { Facility } from '../../api/types';
import { useI18n } from '../../i18n/useI18n';
import { cn } from '../../lib/cn';

/** Pabellón en una línea discreta; tocarlo abre Google Maps */
export function VenueLink({ facility, className }: { facility: Facility; className?: string }) {
  const { t } = useI18n();
  return (
    <a
      href={facility.mapsUrl}
      target="_blank"
      rel="noopener"
      title={t.scoreboard.openMaps}
      className={cn('text-xs wrap-break-word text-muted no-underline hover:text-ink hover:underline', className)}
    >
      📍 {[facility.name, facility.place].filter(Boolean).join(' · ')}
    </a>
  );
}
