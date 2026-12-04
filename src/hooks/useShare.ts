import { useCallback } from 'react';
import { useToast } from './useToast';
import { useI18n } from '../i18n/useI18n';

/** Comparte la página (menú nativo del móvil) o, si no se puede, copia el enlace */
export function useShare() {
  const toast = useToast();
  const { t } = useI18n();
  return useCallback(async (data: { title: string; text: string }) => {
    const url = location.href;
    try {
      if (navigator.share) await navigator.share({ ...data, url });
      else {
        await navigator.clipboard.writeText(url);
        toast(t.scoreboard.linkCopied);
      }
    } catch {}
  }, [toast, t]);
}
