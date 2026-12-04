import { useContext } from 'react';
import { ToastContext } from '../components/ui/ToastProvider';

/** toast('Enlace copiado') */
export const useToast = () => useContext(ToastContext);
