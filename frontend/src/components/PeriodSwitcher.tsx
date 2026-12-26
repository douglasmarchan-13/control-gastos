import { ChevronLeft, ChevronRight } from 'lucide-react';
import { usePeriod } from '../context/PeriodContext';
import { shortDate } from '../lib/dates';

export function PeriodSwitcher() {
  const { start, end, isCurrent, previous, next, reset } = usePeriod();
  return (
    <div className="period">
      <button className="icon-btn" onClick={previous} aria-label="Quincena anterior">
        <ChevronLeft size={22} />
      </button>
      <button className="period__label" onClick={reset} disabled={isCurrent} title="Volver a la quincena actual">
        <strong>
          {shortDate(start)} – {shortDate(end)}
        </strong>
        <small>{isCurrent ? 'Quincena actual' : 'Toca para volver a hoy'}</small>
      </button>
      <button className="icon-btn" onClick={next} aria-label="Quincena siguiente">
        <ChevronRight size={22} />
      </button>
    </div>
  );
}
