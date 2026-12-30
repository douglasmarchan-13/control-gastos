import { useState } from 'react';
import { ChartCard } from './ChartCard';
import { useMoney } from '../../hooks/useMoney';
import { shortDate, shortMonth } from '../../lib/dates';
import { PERIOD_TEXT } from '../../lib/periods';
import type { PeriodHistoryItem, PeriodType } from '../../types';

interface Props {
  items: PeriodHistoryItem[];
  type: PeriodType;
}

/** Ingresos vs. gastos de los últimos periodos (barras agrupadas, un solo eje). */
export function HistoryChart({ items, type }: Props) {
  const text = PERIOD_TEXT[type];
  const axisLabel = type === 'month' ? shortMonth : shortDate;
  const money = useMoney();
  const [selected, setSelected] = useState<string | null>(null);
  const max = Math.max(...items.flatMap((i) => [i.income, i.expenses]), 1);
  const active = items.find((i) => i.start === selected) ?? items[items.length - 1];

  const table = (
    <table className="table">
      <thead>
        <tr>
          <th>{text.column}</th>
          <th className="num">Ingresos</th>
          <th className="num">Gastos</th>
          <th className="num">Balance</th>
        </tr>
      </thead>
      <tbody>
        {items.map((i) => (
          <tr key={i.start}>
            <td>{axisLabel(i.start)}</td>
            <td className="num">{money(i.income)}</td>
            <td className="num">{money(i.expenses)}</td>
            <td className="num">{money(i.balance)}</td>
          </tr>
        ))}
      </tbody>
    </table>
  );

  return (
    <ChartCard title="Tendencia" subtitle={text.trend} table={table}>
      <ul className="legend legend--inline">
        <li>
          <span className="legend__swatch" style={{ background: 'var(--series-1)' }} aria-hidden /> Ingresos
        </li>
        <li>
          <span className="legend__swatch" style={{ background: 'var(--series-2)' }} aria-hidden /> Gastos
        </li>
      </ul>
      <div className="chart-tip" aria-live="polite">
        {active && (
          <>
            <span>{active.label}</span>
            <strong className={active.balance < 0 ? 'text-danger' : ''}>Balance {money(active.balance)}</strong>
          </>
        )}
      </div>
      <div className="gbars" role="img" aria-label={`Ingresos y gastos por ${text.option.toLowerCase()}`}>
        {items.map((i) => (
          <button
            key={i.start}
            className={`gbars__group${active?.start === i.start ? ' gbars__group--active' : ''}`}
            onClick={() => setSelected(i.start)}
            onMouseEnter={() => setSelected(i.start)}
            aria-label={`${i.label}: ingresos ${money(i.income)}, gastos ${money(i.expenses)}`}
          >
            <span className="gbars__bar" style={{ height: `${(i.income / max) * 100}%`, background: 'var(--series-1)' }} />
            <span className="gbars__bar" style={{ height: `${(i.expenses / max) * 100}%`, background: 'var(--series-2)' }} />
          </button>
        ))}
      </div>
      <div className="gbars__axis" aria-hidden>
        {items.map((i) => (
          <span key={i.start}>{axisLabel(i.start)}</span>
        ))}
      </div>
    </ChartCard>
  );
}
