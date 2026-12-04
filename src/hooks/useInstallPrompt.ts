// Aviso para instalar la app (PWA).
// Android/Chrome: diálogo nativo (beforeinstallprompt). iPhone/iPad: instrucciones, Safari no permite lanzarlo.
// Solo desde la segunda visita, pasados unos segundos, fuera del marcador, y si se cierra no vuelve en 30 días.
import { useCallback, useEffect, useState } from 'react';

const INSTALL_KEY = 'vcl.install.v1';
const SNOOZE_MS = 30 * 24 * 3600 * 1000;
const DELAY_MS = 4000;

interface InstallState { visits?: number; dismissedAt?: number }
interface BeforeInstallPromptEvent extends Event {
  prompt(): Promise<void>;
  userChoice: Promise<{ outcome: 'accepted' | 'dismissed' }>;
}

const state: InstallState = (() => { try { return JSON.parse(localStorage.getItem(INSTALL_KEY) || 'null') || {}; } catch { return {}; } })();
const save = () => { try { localStorage.setItem(INSTALL_KEY, JSON.stringify(state)); } catch {} };
// Una visita por carga de la página
state.visits = (state.visits || 0) + 1;
save();

const isStandalone = () =>
  matchMedia('(display-mode: standalone)').matches || matchMedia('(display-mode: fullscreen)').matches ||
  (navigator as { standalone?: boolean }).standalone === true || document.referrer.startsWith('android-app://');
const isIOS = /iPhone|iPad|iPod/.test(navigator.userAgent) || (navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1);
const snoozed = () => !!state.dismissedAt && Date.now() - state.dismissedAt < SNOOZE_MS;

// El evento puede llegar antes de que se monte ningún componente: se guarda aquí
let deferred: BeforeInstallPromptEvent | null = null;
const listeners = new Set<() => void>();
window.addEventListener('beforeinstallprompt', (e) => {
  e.preventDefault(); // en vez de la mini-barra de Chrome, usamos nuestro banner
  deferred = e as BeforeInstallPromptEvent;
  listeners.forEach((fn) => fn());
});
// Si ya está instalada Chrome deja de lanzar beforeinstallprompt, no hace falta recordarlo
window.addEventListener('appinstalled', () => { deferred = null; listeners.forEach((fn) => fn()); });

export function useInstallPrompt(hidden: boolean) {
  const [, rerender] = useState(0);
  const [ready, setReady] = useState(false);
  const [dismissed, setDismissed] = useState(snoozed);

  useEffect(() => {
    const fn = () => rerender((n) => n + 1);
    listeners.add(fn);
    const timer = setTimeout(() => setReady(true), DELAY_MS);
    return () => { listeners.delete(fn); clearTimeout(timer); };
  }, []);

  const dismiss = useCallback(() => {
    state.dismissedAt = Date.now();
    save();
    setDismissed(true);
  }, []);

  const install = useCallback(async () => {
    const p = deferred;
    if (!p) return;
    deferred = null; // el evento solo se puede usar una vez
    rerender((n) => n + 1);
    await p.prompt();
    const { outcome } = await p.userChoice.catch(() => ({ outcome: 'dismissed' as const }));
    if (outcome !== 'accepted') dismiss();
  }, [dismiss]);

  const visible = ready && !hidden && !dismissed && !isStandalone() && (state.visits || 0) >= 2 && (!!deferred || isIOS);
  return { visible, ios: !deferred, install, dismiss };
}
