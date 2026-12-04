import { Button } from './Button';
import { useI18n } from '../../i18n/useI18n';

/** Error de carga con botón para recargar la página */
export function ErrorBox({ message }: { message: string }) {
  const { t } = useI18n();
  return (
    <div className="col-span-full px-4 py-10 text-center text-danger">
      {message}
      <br />
      <Button className="mt-3" onClick={() => location.reload()}>{t.errors.retry}</Button>
    </div>
  );
}
