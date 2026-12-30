import { createContext, useContext, useEffect, useMemo, useState, type ReactNode } from 'react';
import type { PeriodQuery } from '../api/endpoints';
import { periodOf, shiftPeriod, todayIso, type DateRange } from '../lib/dates';
import type { PeriodType } from '../types';

interface PeriodState extends DateRange {
  type: PeriodType;
  /** El periodo contiene el día de hoy. */
  isCurrent: boolean;
  /** Parámetros del periodo para los reportes del API. */
  query: PeriodQuery;
  setType: (type: PeriodType) => void;
  setRange: (range: DateRange) => void;
  /** Quincena o mes anterior / siguiente; no se avanza más allá del actual. */
  previous: () => void;
  next: () => void;
  reset: () => void;
}

const PeriodContext = createContext<PeriodState | null>(null);

/** Fecha de hoy; se actualiza al volver a la app, que puede quedar abierta de un día para otro. */
function useToday() {
  const [today, setToday] = useState(todayIso);
  useEffect(() => {
    const refresh = () => setToday(todayIso());
    document.addEventListener('visibilitychange', refresh);
    window.addEventListener('focus', refresh);
    return () => {
      document.removeEventListener('visibilitychange', refresh);
      window.removeEventListener('focus', refresh);
    };
  }, []);
  return today;
}

/** Periodo seleccionado (quincena, mes o rango), compartido entre Inicio, Movimientos y Análisis. */
export function PeriodProvider({ children }: { children: ReactNode }) {
  const today = useToday();
  const [type, setTypeState] = useState<PeriodType>('fortnight');
  /** Un día de la quincena o mes elegido; null = el actual. */
  const [date, setDate] = useState<string | null>(null);
  const [range, setRange] = useState<DateRange | null>(null);

  const value = useMemo<PeriodState>(() => {
    const anchor = date ?? today;
    const selected = type === 'range' ? (range ?? { start: today, end: today }) : periodOf(type, anchor);
    const isCurrent = today >= selected.start && today <= selected.end;

    const move = (direction: -1 | 1) => {
      if (type === 'range' || (direction === 1 && selected.end >= today)) return;
      const target = shiftPeriod(type, anchor, direction);
      setDate(periodOf(type, target).end >= today ? null : target);
    };

    return {
      ...selected,
      type,
      isCurrent,
      query:
        type === 'range' ? { type, from: selected.start, to: selected.end } : { type, date: selected.start },
      setType: (next) => {
        // El rango arranca con las fechas que ya se estaban viendo.
        if (next === 'range' && type !== 'range') setRange({ start: selected.start, end: selected.end });
        setTypeState(next);
      },
      setRange,
      previous: () => move(-1),
      next: () => move(1),
      reset: () => setDate(null),
    };
  }, [type, date, range, today]);

  return <PeriodContext.Provider value={value}>{children}</PeriodContext.Provider>;
}

export function usePeriod() {
  const ctx = useContext(PeriodContext);
  if (!ctx) throw new Error('usePeriod debe usarse dentro de PeriodProvider');
  return ctx;
}
