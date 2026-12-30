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

export interface DateRange {
  start: string;
  end: string;
}

/** Días entre dos fechas, ambas inclusive. */
export const countDays = (start: string, end: string) =>
  Math.round((fromIso(end).getTime() - fromIso(start).getTime()) / 86_400_000) + 1;

function monthOf(iso: string): DateRange {
  const d = fromIso(iso);
  return {
    start: toIso(new Date(d.getFullYear(), d.getMonth(), 1)),
    end: toIso(new Date(d.getFullYear(), d.getMonth() + 1, 0)),
  };
}

function fortnightOf(iso: string): DateRange {
  const d = fromIso(iso);
  const y = d.getFullYear();
  const m = d.getMonth();
  const last = new Date(y, m + 1, 0).getDate();
  return d.getDate() <= 15
    ? { start: toIso(new Date(y, m, 1)), end: toIso(new Date(y, m, 15)) }
    : { start: toIso(new Date(y, m, 16)), end: toIso(new Date(y, m, last)) };
}

/** Quincena o mes que contiene la fecha. */
export const periodOf = (type: 'fortnight' | 'month', iso: string) =>
  type === 'month' ? monthOf(iso) : fortnightOf(iso);

/** Desplaza a la quincena o mes anterior (-1) o siguiente (+1). Devuelve su fecha de inicio. */
export function shiftPeriod(type: 'fortnight' | 'month', iso: string, direction: -1 | 1) {
  const { start, end } = periodOf(type, iso);
  return direction === 1 ? addDays(end, 1) : periodOf(type, addDays(start, -1)).start;
}

const MONTHS = ['ene', 'feb', 'mar', 'abr', 'may', 'jun', 'jul', 'ago', 'sep', 'oct', 'nov', 'dic'];
const LONG_MONTHS = [
  'Enero', 'Febrero', 'Marzo', 'Abril', 'Mayo', 'Junio',
  'Julio', 'Agosto', 'Septiembre', 'Octubre', 'Noviembre', 'Diciembre',
];
const WEEKDAYS = ['dom', 'lun', 'mar', 'mié', 'jue', 'vie', 'sáb'];

export function dayLabel(iso: string) {
  const today = todayIso();
  if (iso === today) return 'Hoy';
  if (iso === addDays(today, -1)) return 'Ayer';
  return `${WEEKDAYS[fromIso(iso).getDay()]} ${dateWithYear(iso)}`;
}

export const shortDate = (iso: string) => {
  const d = fromIso(iso);
  return `${d.getDate()} ${MONTHS[d.getMonth()]}`;
};

/** Como shortDate, con el año solo si no es el actual. */
const dateWithYear = (iso: string) =>
  iso.slice(0, 4) === todayIso().slice(0, 4) ? shortDate(iso) : `${shortDate(iso)} ${iso.slice(0, 4)}`;

export const rangeLabel = (start: string, end: string) => `${dateWithYear(start)} – ${dateWithYear(end)}`;

export const shortMonth = (iso: string) => MONTHS[fromIso(iso).getMonth()];
export const monthLabel = (iso: string) => `${LONG_MONTHS[fromIso(iso).getMonth()]} ${iso.slice(0, 4)}`;

export const dayOfMonth = (iso: string) => fromIso(iso).getDate();
