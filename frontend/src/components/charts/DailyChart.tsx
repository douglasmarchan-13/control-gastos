import { useState } from 'react';
import { ChartCard } from './ChartCard';
import { useMoney } from '../../hooks/useMoney';
import { dayLabel, dayOfMonth } from '../../lib/dates';

interface Props {
  daily: { date: string; total: number }[];
  /** Línea de referencia: cuánto puedes gastar por día para no pasarte. */
  dailyBudget?: number | null;
}

export function DailyChart({ daily, dailyBudget }: Props) {
  const money = useMoney();
  const [selected, setSelected] = useState<string | null>(null);
  const max = Math.max(...daily.map((d) => d.total), dailyBudget ?? 0, 1);
  const active = daily.find((d) => d.date === selected);

  const table = (
    <table className="table">
      <thead>
        <tr>
          <th>Día</th>
          <th className="num">Gasto</th>
        </tr>
      </thead>
      <tbody>
        {daily.map((d) => (
          <tr key={d.date}>
            <td>{dayLabel(d.date)}</td>
            <td className="num">{money(d.total)}</td>
          </tr>
        ))}
      </tbody>
    </table>
  );

  return (
    <ChartCard title="Gasto por día" subtitle="Toca una barra para ver el detalle" table={table}>
      <div className="chart-tip" aria-live="polite">
        {active ? (
          <>
            <span>{dayLabel(active.date)}</span>
            <strong>{money(active.total)}</strong>
          </>
        ) : (
          <span className="muted">Máximo: {money(Math.max(...daily.map((d) => d.total)))}</span>
        )}
      </div>
      <div className="vbars" role="img" aria-label="Gráfico de barras del gasto diario">
        {dailyBudget ? (
          <div className="vbars__ref" style={{ bottom: `${(dailyBudget / max) * 100}%` }}>
            <span>Límite diario {money(dailyBudget, true)}</span>
          </div>
        ) : null}
        {daily.map((d) => (
          <button
            key={d.date}
            className={`vbars__col${selected === d.date ? ' vbars__col--active' : ''}`}
            onClick={() => setSelected((s) => (s === d.date ? null : d.date))}
            onMouseEnter={() => setSelected(d.date)}
            aria-label={`${dayLabel(d.date)}: ${money(d.total)}`}
          >
            <span
              className="vbars__bar"
              style={{ height: d.total > 0 ? `max(4px, ${(d.total / max) * 100}%)` : 0 }}
            />
          </button>
        ))}
      </div>
      <div className="vbars__axis" aria-hidden>
        {daily.map((d, i) => (
          <span key={d.date}>{i % 3 === 0 || i === daily.length - 1 ? dayOfMonth(d.date) : ''}</span>
        ))}
      </div>
    </ChartCard>
  );
}
