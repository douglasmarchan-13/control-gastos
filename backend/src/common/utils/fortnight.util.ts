/**
 * Utilidades de quincena. Las fechas se manejan como strings 'YYYY-MM-DD'
 * para evitar problemas de zona horaria (columna DATE de Postgres).
 *  - Primera quincena: del 1 al 15.
 *  - Segunda quincena: del 16 al último día del mes.
 */
export interface Fortnight {
  start: string;
  end: string;
  half: 1 | 2;
  year: number;
  month: number; // 1-12
  totalDays: number;
}

const pad = (n: number) => String(n).padStart(2, '0');

export const toIsoDate = (year: number, month: number, day: number) =>
  `${year}-${pad(month)}-${pad(day)}`;

export const daysInMonth = (year: number, month: number) => new Date(Date.UTC(year, month, 0)).getUTCDate();

export function parseIsoDate(date: string): { year: number; month: number; day: number } {
  const [year, month, day] = date.split('-').map(Number);
  return { year, month, day };
}

export function getFortnight(date: string): Fortnight {
  const { year, month, day } = parseIsoDate(date);
  const half: 1 | 2 = day <= 15 ? 1 : 2;
  const lastDay = daysInMonth(year, month);
  const startDay = half === 1 ? 1 : 16;
  const endDay = half === 1 ? 15 : lastDay;
  return {
    start: toIsoDate(year, month, startDay),
    end: toIsoDate(year, month, endDay),
    half,
    year,
    month,
    totalDays: endDay - startDay + 1,
  };
}

export function getPreviousFortnight(f: Fortnight): Fortnight {
  if (f.half === 2) return getFortnight(toIsoDate(f.year, f.month, 1));
  const prevMonth = f.month === 1 ? 12 : f.month - 1;
  const prevYear = f.month === 1 ? f.year - 1 : f.year;
  return getFortnight(toIsoDate(prevYear, prevMonth, 16));
}

/** Lista de fechas 'YYYY-MM-DD' entre start y end (inclusive). */
export function eachDay(start: string, end: string): string[] {
  const s = parseIsoDate(start);
  const e = parseIsoDate(end);
  const days: string[] = [];
  const cursor = new Date(Date.UTC(s.year, s.month - 1, s.day));
  const last = Date.UTC(e.year, e.month - 1, e.day);
  while (cursor.getTime() <= last) {
    days.push(cursor.toISOString().slice(0, 10));
    cursor.setUTCDate(cursor.getUTCDate() + 1);
  }
  return days;
}

/** Día de la semana (0 = domingo) de una fecha ISO. */
export const weekday = (date: string) => {
  const { year, month, day } = parseIsoDate(date);
  return new Date(Date.UTC(year, month - 1, day)).getUTCDay();
};
