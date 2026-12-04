import { Spinner } from './Spinner';

/** Mensaje de carga que ocupa todo el ancho de la lista */
export function Loading({ children }: { children: string }) {
  return (
    <div className="col-span-full px-4 py-10 text-center text-muted">
      <Spinner />
      {children}
    </div>
  );
}
