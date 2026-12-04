// Enlaces antiguos con almohadilla (#/m/123, #/?r=123) que ya se hayan compartido: se pasan a la URL actual.
// Se ejecuta al importarse, antes de crear el router (main.tsx lo importa el primero).
import { DEFAULT_LANG } from './shared/i18n';

const h = location.hash;
if (h.startsWith('#/')) {
  const m = h.match(/^#\/m\/(\d+)/);
  const r = new URLSearchParams(h.split('?')[1]).get('r');
  const path = m ? `/${DEFAULT_LANG}/match/${m[1]}` : r ? `/${DEFAULT_LANG}/calendar/${r}` : `/${DEFAULT_LANG}`;
  history.replaceState(null, '', path);
}
