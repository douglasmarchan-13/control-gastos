import { useState } from 'react';
import { ChevronLeft, ChevronRight } from 'lucide-react';
import { usePeriod } from '../context/PeriodContext';
import { countDays, monthLabel, rangeLabel } from '../lib/dates';
import { PERIOD_TEXT } from '../lib/periods';
import type { PeriodType } from '../types';

const TYPES: PeriodType[] = ['fortnight', 'month', 'range'];
const MIN_DATE = '2000-01-01';
/** El mismo máximo que acepta el API. */
const MAX_RANGE_DAYS = 366;

const NAV_TEXT = {
  fortnight: {
    previous: 'Quincena anterior',
    next: 'Quincena siguiente',
    current: 'Quincena actual',
    reset: 'Volver a la quincena actual',
  },
  month: {
    previous: 'Mes anterior',
    next: 'Mes siguiente',
    current: 'Mes actual',
    reset: 'Volver al mes actual',
  },
};

/** Filtro de fechas: por quincena, por mes o por un periodo desde - hasta. */
export function PeriodSwitcher() {
  const { type, setType } = usePeriod();
  return (
    <div className="period-filter">
      <div className="segmented" role="group" aria-label="Filtrar por fecha">
        {TYPES.map((t) => (
          <button
            key={t}
            aria-pressed={type === t}
            className={`segmented__item${type === t ? ' segmented__item--active' : ''}`}
            onClick={() => setType(t)}
          >
            {PERIOD_TEXT[t].option}
          </button>
        ))}
      </div>
      {type === 'range' ? <RangeFields /> : <PeriodNav type={type} />}
    </div>
  );
}

function PeriodNav({ type }: { type: Exclude<PeriodType, 'range'> }) {
  const { start, end, isCurrent, previous, next, reset } = usePeriod();
  const text = NAV_TEXT[type];
  return (
    <div className="period">
      <button className="icon-btn" onClick={previous} aria-label={text.previous}>
        <ChevronLeft size={22} />
      </button>
      <button className="period__label" onClick={reset} disabled={isCurrent} title={text.reset}>
        <strong>{type === 'month' ? monthLabel(start) : rangeLabel(start, end)}</strong>
        <small>{isCurrent ? text.current : 'Toca para volver a hoy'}</small>
      </button>
      <button className="icon-btn" onClick={next} disabled={isCurrent} aria-label={text.next}>
        <ChevronRight size={22} />
      </button>
    </div>
  );
}

function rangeError(start: string, end: string) {
  if (start < MIN_DATE || end < MIN_DATE) return 'Indica la fecha desde y la fecha hasta.';
  if (start > end) return 'La fecha desde no puede ser posterior a la fecha hasta.';
  if (countDays(start, end) > MAX_RANGE_DAYS) return 'El periodo no puede pasar de un año.';
  return null;
}

/** Las fechas se aplican solo cuando forman un periodo válido; mientras tanto se conserva el anterior. */
function RangeFields() {
  const { start, end, setRange } = usePeriod();
  const [draft, setDraft] = useState({ start, end });
  const error = rangeError(draft.start, draft.end);

  const change = (part: Partial<typeof draft>) => {
    const updated = { ...draft, ...part };
    setDraft(updated);
    if (!rangeError(updated.start, updated.end)) setRange(updated);
  };

  return (
    <div className="period period--range">
      <label className="field">
        <span className="field__label">Desde</span>
        <input
          type="date"
          className="input input--date"
          min={MIN_DATE}
          value={draft.start}
          onChange={(e) => change({ start: e.target.value })}
        />
      </label>
      <label className="field">
        <span className="field__label">Hasta</span>
        <input
          type="date"
          className="input input--date"
          min={MIN_DATE}
          value={draft.end}
          onChange={(e) => change({ end: e.target.value })}
        />
      </label>
      {error && (
        <p className="period__error" role="alert">
          {error} Se muestra {rangeLabel(start, end)}.
        </p>
      )}
    </div>
  );
}
