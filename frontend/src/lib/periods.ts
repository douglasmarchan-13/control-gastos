import type { PeriodType } from '../types';

/** Textos de la interfaz según el tipo de periodo elegido. */
export const PERIOD_TEXT: Record<
  PeriodType,
  { option: string; column: string; title: string; inThis: string; lastDay: string; trend: string }
> = {
  fortnight: {
    option: 'Quincena',
    column: 'Quincena',
    title: 'Tu quincena',
    inThis: 'en esta quincena',
    lastDay: 'Último día de la quincena',
    trend: 'Últimas 6 quincenas',
  },
  month: {
    option: 'Mes',
    column: 'Mes',
    title: 'Tu mes',
    inThis: 'en este mes',
    lastDay: 'Último día del mes',
    trend: 'Últimos 6 meses',
  },
  range: {
    option: 'Periodo',
    column: 'Desde',
    title: 'Tu periodo',
    inThis: 'en este periodo',
    lastDay: 'Último día del periodo',
    trend: 'Este periodo y los 5 anteriores de igual duración',
  },
};
