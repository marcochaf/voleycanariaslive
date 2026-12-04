import { IconButton } from '../ui/IconButton';
import { useI18n } from '../../i18n/useI18n';

/** Botones Compartir y Pantalla completa */
export function ScoreboardActions({ onShare, onFullscreen }: { onShare: () => void; onFullscreen: () => void }) {
  const { t } = useI18n();
  return (
    <div className="flex gap-2">
      <IconButton label={t.scoreboard.share} onClick={onShare}>⤴</IconButton>
      <IconButton label={t.scoreboard.fullscreen} onClick={onFullscreen}>⛶</IconButton>
    </div>
  );
}
