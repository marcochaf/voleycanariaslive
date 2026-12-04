// Rutas: todo cuelga de /:lang (es | en). Los segmentos son los mismos en todos los idiomas (shared/urls.ts).
//   /:lang/match/…/{id}   marcador
//   /:lang/…              portada (/:lang, /:lang/calendar/…/{roundId}, /:lang/standings/…/{groupId})
// La página la elige LangPages con parsePath (la misma función que usa el Worker): así la portada sigue
// montada al cambiar de jornada o pestaña, aunque cambie la URL.
import { createBrowserRouter, Navigate, useLocation } from 'react-router';
import { Layout } from './components/layout/Layout';
import { HomePage } from './pages/home/HomePage';
import { MatchPage } from './pages/match/MatchPage';
import { homePath, parsePath } from './shared/urls';
import { pickLang } from './shared/i18n';

/** / → idioma del navegador (normalmente lo hace antes el Worker con Accept-Language) */
function RootRedirect() {
  return <Navigate to={homePath(pickLang(navigator.languages))} replace />;
}

function LangPages() {
  const { pathname } = useLocation();
  return parsePath(pathname).type === 'match' ? <MatchPage /> : <HomePage />;
}

export const router = createBrowserRouter([
  { path: '/', element: <RootRedirect /> },
  { path: '/:lang/*', element: <Layout><LangPages /></Layout> },
]);
