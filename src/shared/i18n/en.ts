// English texts. Same keys as es.ts (the Messages type enforces it).
import type { Messages } from './index';

export const en: Messages = {
  lang: {
    name: 'English',
    switchTo: 'Ver en español',
  },
  status: {
    scheduled: 'Scheduled',
    live: 'Live',
    finished: 'Final',
    pending: 'Awaiting result',
    postponed: 'Postponed',
    canceled: 'Cancelled',
  },
  days: { today: 'Today', yesterday: 'Yesterday', tomorrow: 'Tomorrow' },
  tbd: 'Time to be confirmed',
  tbdTeam: 'To be decided',
  otherCategory: 'Other',
  filters: {
    category: 'Category',
    tournament: 'Competition',
    group: 'Group',
    chooseCategory: 'Choose category',
    chooseTournament: 'Choose competition',
    chooseGroup: 'Choose group',
    loading: 'Loading…',
    error: 'Error',
    leagues: 'League',
    tourneys: 'Tournaments',
  },
  tabs: { matches: 'Matches', standings: 'Standings' },
  round: {
    label: 'Matchday',
    name: (n: string) => `Matchday ${n}`,
    prev: 'Previous matchday',
    next: 'Next matchday',
    today: ' · today',
    noDate: 'No date',
  },
  loading: {
    rounds: 'Loading matchdays…',
    matches: 'Loading matches…',
    standings: 'Loading standings…',
    scoreboard: 'Loading scoreboard…',
  },
  empty: {
    select: 'Choose a category, competition and group.',
    selectMatches: 'Choose a category, competition and group to see the matches.',
    noRounds: 'This group has no matchdays.',
    noMatches: 'There are no matches on this matchday.',
    noStandings: 'This group has no standings (it may be a knockout stage).',
  },
  errors: {
    categories: 'Could not load the competitions.',
    rounds: 'Could not load the matchdays.',
    matches: 'Could not load the matches.',
    standings: 'Could not load the standings.',
    match: 'Could not load the match.',
    retry: 'Try again',
  },
  match: {
    setsAria: 'Score by set',
  },
  scoreboard: {
    back: '‹ Matches',
    share: 'Share',
    fullscreen: 'Full screen',
    finalResult: 'Final score',
    setsWon: 'Sets won',
    setsTotal: 'Sets',
    updated: 'Updated',
    shareText: 'Live scoreboard',
    linkCopied: 'Link copied',
    openMaps: 'Open in Google Maps',
  },
  standings: {
    pos: '#',
    team: 'Team',
    cols: {
      points: ['Pts', 'Points'],
      played: ['P', 'Played'],
      won: ['W', 'Won'],
      lost: ['L', 'Lost'],
      setsFor: ['SW', 'Sets won'],
      setsAgainst: ['SL', 'Sets lost'],
      ptsFor: ['PF', 'Points for'],
      ptsAgainst: ['PA', 'Points against'],
    },
    legend: 'Tap ☆ to highlight your favourite teams · P played · W won · L lost · SW/SL sets won/lost',
    legendPoints: ' · PF/PA points for/against',
  },
  fav: {
    aria: (team: string) => `Favourite team: ${team}`,
    title: 'Mark as favourite',
  },
  install: {
    aria: 'Install the app',
    title: (app: string) => `Install ${app}`,
    iosBefore: 'Tap',
    iosShare: 'Share',
    iosAfter: 'Share and then “Add to Home Screen”.',
    android: 'Live scores, one tap away on your home screen.',
    button: 'Install',
    close: 'Close',
  },
  footer: {
    legal: 'Legal notice',
    dataBy: 'Data from',
  },
  legal: {
    title: 'Legal notice',
    p1: 'Personal, non-profit project made for learning purposes.',
    p2: 'The information may contain errors or delays: always check the official sources.',
    contact: 'For more information, write to us at',
    close: 'Close',
  },
  seo: {
    siteDescription: (federation: string) => `Live volleyball scores from ${federation} matches`,
    calendarTitle: (round: string, tournament: string, group: string, site: string) =>
      `${round} · ${tournament} · ${group} — Fixtures and results | ${site}`,
    standingsTitle: (tournament: string, group: string, site: string) => `Standings ${tournament} · ${group} | ${site}`,
    matchTitle: (home: string, away: string, tournament: string, site: string) =>
      `${home} vs ${away}${tournament ? ` · ${tournament}` : ''} | ${site}`,
    calendarDescription: (round: string, tournament: string, group: string, federation: string) =>
      `Matches, times, venues and results of ${round} of ${tournament} (${group}). Live scores from ${federation}.`,
    standingsDescription: (tournament: string, group: string) =>
      `Up-to-date standings of ${tournament} (${group}): points, matches played, won and lost, and sets and points for and against.`,
    matchResult: (home: string, score: string, away: string, ctx: string, day: string, place: string) =>
      `Result ${home} ${score} ${away}, ${ctx}. Played on ${day}${place}. Set-by-set score.`,
    matchPreview: (home: string, away: string, ctx: string, day: string, time: string, place: string) =>
      `${home} vs ${away}, ${ctx}: ${day}${time ? ` at ${time}` : ''}${place}. Follow the live score.`,
    place: (venue: string, city: string) => ` at ${venue}${city ? ` (${city})` : ''}`,
    sport: 'Volleyball',
  },
};
