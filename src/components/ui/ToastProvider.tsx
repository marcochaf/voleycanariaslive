import { createContext, useCallback, useState, type ReactNode } from 'react';

export const ToastContext = createContext<(msg: string) => void>(() => {});

const TOAST_MS = 2200;

/** Mensajes breves abajo de la pantalla («Enlace copiado») */
export function ToastProvider({ children }: { children: ReactNode }) {
  const [msg, setMsg] = useState<{ text: string; id: number } | null>(null);
  const show = useCallback((text: string) => {
    const id = Date.now();
    setMsg({ text, id });
    setTimeout(() => setMsg((m) => (m?.id === id ? null : m)), TOAST_MS);
  }, []);
  return (
    <ToastContext value={show}>
      {children}
      {msg && (
        <div role="status" className="fixed bottom-[calc(env(safe-area-inset-bottom)+24px)] left-1/2 z-50 -translate-x-1/2 rounded-[10px] border border-line bg-card2 px-4 py-2.5">
          {msg.text}
        </div>
      )}
    </ToastContext>
  );
}
