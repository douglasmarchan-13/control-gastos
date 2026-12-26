import { createContext, useContext, useMemo, useState, type ReactNode } from 'react';
import { fortnightOf, shiftFortnight, todayIso, type FortnightRange } from '../lib/dates';

interface PeriodState extends FortnightRange {
  /** Fecha de referencia (cualquier día dentro de la quincena seleccionada). */
  date: string;
  isCurrent: boolean;
  previous: () => void;
  next: () => void;
  reset: () => void;
}

const PeriodContext = createContext<PeriodState | null>(null);

/** Quincena seleccionada, compartida entre Inicio, Movimientos y Análisis. */
export function PeriodProvider({ children }: { children: ReactNode }) {
  const [date, setDate] = useState(todayIso);

  const value = useMemo<PeriodState>(() => {
    const range = fortnightOf(date);
    const current = fortnightOf(todayIso());
    return {
      ...range,
      date,
      isCurrent: range.start === current.start,
      previous: () => setDate((d) => shiftFortnight(d, -1)),
      next: () => setDate((d) => shiftFortnight(d, 1)),
      reset: () => setDate(todayIso()),
    };
  }, [date]);

  return <PeriodContext.Provider value={value}>{children}</PeriodContext.Provider>;
}

export function usePeriod() {
  const ctx = useContext(PeriodContext);
  if (!ctx) throw new Error('usePeriod debe usarse dentro de PeriodProvider');
  return ctx;
}
