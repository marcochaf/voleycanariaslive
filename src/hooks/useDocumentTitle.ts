import { useEffect } from 'react';

/** Título de la pestaña del navegador */
export function useDocumentTitle(title: string | null | undefined) {
  useEffect(() => {
    if (title) document.title = title;
  }, [title]);
}
