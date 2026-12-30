import { daysInMonth, getFortnight, getPreviousFortnight, parseIsoDate, toIsoDate } from './fortnight.util';

/** Cómo se eligen las fechas de un reporte: por quincena, por mes o con un rango libre (desde - hasta). */
export enum PeriodType {
  Fortnight = 'fortnight',
  Month = 'month',
  Range = 'range',
}

export interface Period {
  type: PeriodType;
  start: string;
  end: string;
  /** 1ra o 2da quincena; null si el periodo no es una quincena. */
  half: 1 | 2 | null;
  label: string;
  totalDays: number;
}

/** Un año (bisiesto incluido): evita reportes diarios desmedidos. */
export const MAX_RANGE_DAYS = 366;

const MONTHS = [
  'enero', 'febrero', 'marzo', 'abril', 'mayo', 'junio',
  'julio', 'agosto', 'septiembre', 'octubre', 'noviembre', 'diciembre',
];
const DAY_MS = 86_400_000;

const toUtc = (date: string) => {
  const { year, month, day } = parseIsoDate(date);
  return Date.UTC(year, month - 1, day);
};
const addDays = (date: string, days: number) => new Date(toUtc(date) + days * DAY_MS).toISOString().slice(0, 10);

/** Días entre dos fechas, ambas inclusive. Es menor que 1 si `end` es anterior a `start`. */
export const countDays = (start: string, end: string) => Math.round((toUtc(end) - toUtc(start)) / DAY_MS) + 1;

export function fortnightPeriod(date: string): Period {
  const { start, end, half, month, year, totalDays } = getFortnight(date);
  const label = `${half === 1 ? '1ra' : '2da'} quincena de ${MONTHS[month - 1]} ${year}`;
  return { type: PeriodType.Fortnight, start, end, half, label, totalDays };
}

export function monthPeriod(date: string): Period {
  const { year, month } = parseIsoDate(date);
  const totalDays = daysInMonth(year, month);
  return {
    type: PeriodType.Month,
    start: toIsoDate(year, month, 1),
    end: toIsoDate(year, month, totalDays),
    half: null,
    label: `${MONTHS[month - 1]} ${year}`,
    totalDays,
  };
}

export function rangePeriod(start: string, end: string): Period {
  const s = parseIsoDate(start);
  const e = parseIsoDate(end);
  const short = (d: typeof s) => `${d.day} ${MONTHS[d.month - 1].slice(0, 3)}`;
  return {
    type: PeriodType.Range,
    start,
    end,
    half: null,
    label: `${short(s)}${s.year === e.year ? '' : ` ${s.year}`} – ${short(e)} ${e.year}`,
    totalDays: countDays(start, end),
  };
}

/** Periodo inmediatamente anterior; el de un rango libre tiene su misma cantidad de días. */
export function previousPeriod(p: Period): Period {
  switch (p.type) {
    case PeriodType.Fortnight:
      return fortnightPeriod(getPreviousFortnight(getFortnight(p.start)).start);
    case PeriodType.Month:
      return monthPeriod(addDays(p.start, -1));
    case PeriodType.Range:
      return rangePeriod(addDays(p.start, -p.totalDays), addDays(p.start, -1));
  }
}
