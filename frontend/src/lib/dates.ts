/** Fechas como 'YYYY-MM-DD' en la zona horaria local del teléfono. */
const pad = (n: number) => String(n).padStart(2, '0');

export const toIso = (d: Date) => `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;
export const fromIso = (iso: string) => {
  const [y, m, d] = iso.split('-').map(Number);
  return new Date(y, m - 1, d);
};
export const todayIso = () => toIso(new Date());
export const addDays = (iso: string, days: number) => {
  const d = fromIso(iso);
  d.setDate(d.getDate() + days);
  return toIso(d);
};

export interface FortnightRange {
  start: string;
  end: string;
}

export function fortnightOf(iso: string): FortnightRange {
  const d = fromIso(iso);
  const y = d.getFullYear();
  const m = d.getMonth();
  const last = new Date(y, m + 1, 0).getDate();
  return d.getDate() <= 15
    ? { start: toIso(new Date(y, m, 1)), end: toIso(new Date(y, m, 15)) }
    : { start: toIso(new Date(y, m, 16)), end: toIso(new Date(y, m, last)) };
}

/** Desplaza a la quincena anterior (-1) o siguiente (+1). Devuelve su fecha de inicio. */
export function shiftFortnight(iso: string, direction: -1 | 1) {
  const { start, end } = fortnightOf(iso);
  return direction === 1 ? addDays(end, 1) : fortnightOf(addDays(start, -1)).start;
}

const MONTHS = ['ene', 'feb', 'mar', 'abr', 'may', 'jun', 'jul', 'ago', 'sep', 'oct', 'nov', 'dic'];
const WEEKDAYS = ['dom', 'lun', 'mar', 'mié', 'jue', 'vie', 'sáb'];

export function dayLabel(iso: string) {
  const today = todayIso();
  if (iso === today) return 'Hoy';
  if (iso === addDays(today, -1)) return 'Ayer';
  const d = fromIso(iso);
  return `${WEEKDAYS[d.getDay()]} ${d.getDate()} ${MONTHS[d.getMonth()]}`;
}

export const shortDate = (iso: string) => {
  const d = fromIso(iso);
  return `${d.getDate()} ${MONTHS[d.getMonth()]}`;
};

export const dayOfMonth = (iso: string) => fromIso(iso).getDate();
