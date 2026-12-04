// Fechas en la zona horaria de la federación. La API da fechas "YYYY-MM-DD HH:mm:ss" en hora local.
import { currentFederation } from '../shared/federations';

export const TZ = currentFederation().tz;

/** Convierte "YYYY-MM-DD HH:mm:ss" en hora de la federación a epoch ms. */
export function zonedToEpoch(str: string, tz = TZ): number {
  const [d, t = '00:00:00'] = str.split(' ');
  const asUTC = Date.parse(`${d}T${t}Z`);
  const parts = new Intl.DateTimeFormat('en-US', { timeZone: tz, hourCycle: 'h23', year: 'numeric', month: '2-digit', day: '2-digit', hour: '2-digit', minute: '2-digit', second: '2-digit' })
    .formatToParts(new Date(asUTC))
    .reduce<Record<string, string>>((o, p) => ((o[p.type] = p.value), o), {});
  const shown = Date.UTC(+parts.year, +parts.month - 1, +parts.day, +parts.hour, +parts.minute, +parts.second);
  return asUTC - (shown - asUTC);
}

/** Hoy como "YYYY-MM-DD" en la zona de la federación */
export function todayYMD(tz = TZ): string {
  return new Intl.DateTimeFormat('en-CA', { timeZone: tz }).format(new Date());
}

export function addDay(ymd: string, n: number): string {
  const d = new Date(ymd + 'T12:00:00Z');
  d.setUTCDate(d.getUTCDate() + n);
  return d.toISOString().slice(0, 10);
}
