import { useState } from 'react';
import { ChartCard } from './ChartCard';
import { useMoney } from '../../hooks/useMoney';
import { dayLabel, dayOfMonth, monthLabel, rangeLabel, shortDate, shortMonth } from '../../lib/dates';

interface Props {
  daily: { date: string; total: number }[];
  /** Línea de referencia: cuánto puedes gastar por día para no pasarte. */
  dailyBudget?: number | null;
}

type Unit = 'day' | 'week' | 'month';

const UNIT_TEXT: Record<Unit, { title: string; column: string; chart: string }> = {
  day: { title: 'Gasto por día', column: 'Día', chart: 'Gráfico de barras del gasto diario' },
  week: { title: 'Gasto por semana', column: 'Semana', chart: 'Gráfico de barras del gasto semanal' },
  month: { title: 'Gasto por mes', column: 'Mes', chart: 'Gráfico de barras del gasto mensual' },
};

interface Bar {
  date: string;
  end: string;
  total: number;
}

/** En rangos largos una barra por día no se distingue: se agrupan de a 7 días o por mes. */
function groupDays(daily: Props['daily']): { unit: Unit; bars: Bar[] } {
  const unit: Unit = daily.length <= 31 ? 'day' : daily.length <= 92 ? 'week' : 'month';
  const groups = new Map<string | number, Bar>();
  daily.forEach((d, i) => {
    const key = unit === 'day' ? d.date : unit === 'week' ? Math.floor(i / 7) : d.date.slice(0, 7);
    const bar = groups.get(key) ?? { date: d.date, end: d.date, total: 0 };
    bar.end = d.date;
    bar.total += d.total;
    groups.set(key, bar);
  });
  return { unit, bars: [...groups.values()] };
}

const barLabel = (bar: Bar, unit: Unit) =>
  unit === 'day' ? dayLabel(bar.date) : unit === 'week' ? rangeLabel(bar.date, bar.end) : monthLabel(bar.date);

export function DailyChart({ daily, dailyBudget }: Props) {
  const { unit, bars } = groupDays(daily);
  const text = UNIT_TEXT[unit];
  const limit = unit === 'day' ? dailyBudget : null;
  const money = useMoney();
  const [selected, setSelected] = useState<string | null>(null);
  const max = Math.max(...bars.map((d) => d.total), limit ?? 0, 1);
  const active = bars.find((d) => d.date === selected);

  const table = (
    <table className="table">
      <thead>
        <tr>
          <th>{text.column}</th>
          <th className="num">Gasto</th>
        </tr>
      </thead>
      <tbody>
        {bars.map((d) => (
          <tr key={d.date}>
            <td>{barLabel(d, unit)}</td>
            <td className="num">{money(d.total)}</td>
          </tr>
        ))}
      </tbody>
    </table>
  );

  return (
    <ChartCard title={text.title} subtitle="Toca una barra para ver el detalle" table={table}>
      <div className="chart-tip" aria-live="polite">
        {active ? (
          <>
            <span>{barLabel(active, unit)}</span>
            <strong>{money(active.total)}</strong>
          </>
        ) : (
          <span className="muted">Máximo: {money(Math.max(...bars.map((d) => d.total)))}</span>
        )}
      </div>
      <div className="vbars" role="img" aria-label={text.chart}>
        {limit ? (
          <div className="vbars__ref" style={{ bottom: `${(limit / max) * 100}%` }}>
            <span>Límite diario {money(limit, true)}</span>
          </div>
        ) : null}
        {bars.map((d) => (
          <button
            key={d.date}
            className={`vbars__col${selected === d.date ? ' vbars__col--active' : ''}`}
            onClick={() => setSelected((s) => (s === d.date ? null : d.date))}
            onMouseEnter={() => setSelected(d.date)}
            aria-label={`${barLabel(d, unit)}: ${money(d.total)}`}
          >
            <span
              className="vbars__bar"
              style={{ height: d.total > 0 ? `max(4px, ${(d.total / max) * 100}%)` : 0 }}
            />
          </button>
        ))}
      </div>
      <div className="vbars__axis" aria-hidden>
        {bars.map((d, i) => (
          <span key={d.date}>
            {unit === 'month'
              ? shortMonth(d.date)
              : unit === 'week'
                ? i % 3 === 0 && shortDate(d.date)
                : (i % 3 === 0 || i === bars.length - 1) && dayOfMonth(d.date)}
          </span>
        ))}
      </div>
    </ChartCard>
  );
}
