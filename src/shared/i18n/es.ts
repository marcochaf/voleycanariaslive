// Textos en español. El inglés (en.ts) tiene que tener exactamente las mismas claves (tipo Messages).
// Lo comparten la app (src/) y el Worker (títulos y descripciones para buscadores).

export const es = {
  lang: {
    name: 'Español',
    switchTo: 'Ver en inglés',
  },
  status: {
    scheduled: 'Programado',
    live: 'En directo',
    finished: 'Finalizado',
    pending: 'Pendiente de acta',
    postponed: 'Aplazado',
    canceled: 'Suspendido',
  },
  days: { today: 'Hoy', yesterday: 'Ayer', tomorrow: 'Mañana' },
  tbd: 'Horario por definir',
  tbdTeam: 'Por determinar',
  otherCategory: 'Otras',
  filters: {
    category: 'Categoría',
    tournament: 'Competición',
    group: 'Grupo',
    chooseCategory: 'Elige categoría',
    chooseTournament: 'Elige competición',
    chooseGroup: 'Elige grupo',
    loading: 'Cargando…',
    error: 'Error',
    leagues: 'Liga',
    tourneys: 'Torneos',
  },
  tabs: { matches: 'Partidos', standings: 'Clasificación' },
  round: {
    label: 'Jornada',
    name: (n: string) => `Jornada ${n}`,
    prev: 'Jornada anterior',
    next: 'Jornada siguiente',
    today: ' · hoy',
    noDate: 'Sin fecha',
  },
  loading: {
    rounds: 'Cargando jornadas…',
    matches: 'Cargando partidos…',
    standings: 'Cargando clasificación…',
    scoreboard: 'Cargando marcador…',
  },
  empty: {
    select: 'Selecciona categoría, competición y grupo.',
    selectMatches: 'Selecciona categoría, competición y grupo para ver los partidos.',
    noRounds: 'Este grupo no tiene jornadas.',
    noMatches: 'No hay partidos en esta jornada.',
    noStandings: 'Este grupo no tiene clasificación (puede ser una fase eliminatoria).',
  },
  errors: {
    categories: 'No se pudieron cargar las competiciones.',
    rounds: 'No se pudieron cargar las jornadas.',
    matches: 'No se pudieron cargar los partidos.',
    standings: 'No se pudo cargar la clasificación.',
    match: 'No se pudo cargar el partido.',
    retry: 'Reintentar',
  },
  match: {
    setsAria: 'Resultado por sets',
  },
  scoreboard: {
    back: '‹ Partidos',
    share: 'Compartir',
    fullscreen: 'Pantalla completa',
    finalResult: 'Resultado final',
    setsWon: 'Sets ganados',
    setsTotal: 'Sets',
    updated: 'Actualizado',
    shareText: 'Marcador en directo',
    linkCopied: 'Enlace copiado',
    openMaps: 'Abrir en Google Maps',
  },
  standings: {
    pos: '#',
    team: 'Equipo',
    cols: {
      points: ['Pts', 'Puntos'],
      played: ['PJ', 'Partidos jugados'],
      won: ['PG', 'Partidos ganados'],
      lost: ['PP', 'Partidos perdidos'],
      setsFor: ['SF', 'Sets a favor'],
      setsAgainst: ['SC', 'Sets en contra'],
      ptsFor: ['PF', 'Puntos a favor'],
      ptsAgainst: ['PC', 'Puntos en contra'],
    },
    legend: 'Toca ☆ para destacar tus equipos favoritos · PJ jugados · PG ganados · PP perdidos · SF/SC sets a favor/en contra',
    legendPoints: ' · PF/PC puntos a favor/en contra',
  },
  fav: {
    aria: (team: string) => `Equipo favorito: ${team}`,
    title: 'Marcar como favorito',
  },
  install: {
    aria: 'Instalar la aplicación',
    title: (app: string) => `Instala ${app}`,
    iosBefore: 'Pulsa',
    iosShare: 'Compartir',
    iosAfter: 'Compartir y luego «Añadir a pantalla de inicio».',
    android: 'Los marcadores, a un toque desde tu pantalla de inicio.',
    button: 'Instalar',
    close: 'Cerrar',
  },
  footer: {
    legal: 'Aviso legal',
    dataBy: 'Datos de',
  },
  legal: {
    title: 'Aviso legal',
    p1: 'Proyecto personal sin ánimo de lucro, con fines formativos.',
    p2: 'La información puede contener errores o retrasos: consulta siempre las fuentes oficiales.',
    contact: 'Si necesitas más información escríbenos a',
    close: 'Cerrar',
  },
  // Para buscadores y redes sociales (los usa el Worker) y para el título de la pestaña
  seo: {
    siteDescription: (federation: string) => `Marcadores en directo de los partidos de la ${federation}`,
    calendarTitle: (round: string, tournament: string, group: string, site: string) =>
      `${round} · ${tournament} · ${group} — Calendario y resultados | ${site}`,
    standingsTitle: (tournament: string, group: string, site: string) => `Clasificación ${tournament} · ${group} | ${site}`,
    matchTitle: (home: string, away: string, tournament: string, site: string) =>
      `${home} vs ${away}${tournament ? ` · ${tournament}` : ''} | ${site}`,
    calendarDescription: (round: string, tournament: string, group: string, federation: string) =>
      `Partidos, horarios, pabellones y resultados de la ${round} de ${tournament} (${group}). Marcadores en directo de la ${federation}.`,
    standingsDescription: (tournament: string, group: string) =>
      `Clasificación actualizada de ${tournament} (${group}): puntos, partidos jugados, ganados y perdidos, y sets y puntos a favor y en contra.`,
    matchResult: (home: string, score: string, away: string, ctx: string, day: string, place: string) =>
      `Resultado ${home} ${score} ${away}, ${ctx}. Jugado el ${day}${place}. Marcador set a set.`,
    matchPreview: (home: string, away: string, ctx: string, day: string, time: string, place: string) =>
      `${home} vs ${away}, ${ctx}: ${day}${time ? ` a las ${time}` : ''}${place}. Sigue el marcador en directo.`,
    place: (venue: string, city: string) => ` en ${venue}${city ? ` (${city})` : ''}`,
    sport: 'Voleibol',
  },
};
