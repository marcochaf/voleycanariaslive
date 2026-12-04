// Última portada vista en esta sesión (jornada o clasificación), para el enlace «‹ Partidos» del marcador.
// null si se entró directamente a un partido.
let lastHome: string | null = null;
export const getLastHome = () => lastHome;
export const setLastHome = (path: string) => { lastHome = path; };
