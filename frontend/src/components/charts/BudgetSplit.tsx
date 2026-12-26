import { ChartCard } from './ChartCard';
import { useMoney } from '../../hooks/useMoney';
import { formatPercent } from '../../lib/format';

interface Props {
  income: number;
  essential: number;
  discretionary: number;
}

/** Regla 50/30/20: compara cómo repartiste tu ingreso contra lo recomendado. */
export function BudgetSplit({ income, essential, discretionary }: Props) {
  const money = useMoney();
  const savings = Math.max(0, income - essential - discretionary);
  const base = Math.max(income, essential + discretionary, 1);

  const parts = [
    { key: 'essential', label: 'Esenciales', value: essential, target: 0.5, color: 'var(--series-1)', better: 'lower' },
    { key: 'discretionary', label: 'No esenciales', value: discretionary, target: 0.3, color: 'var(--series-2)', better: 'lower' },
    { key: 'savings', label: 'Ahorro', value: savings, target: 0.2, color: 'var(--series-3)', better: 'higher' },
  ] as const;

  return (
    <ChartCard title="Regla 50 / 30 / 20" subtitle="Cómo repartiste tu ingreso vs. lo recomendado">
      <div className="stack" role="img" aria-label="Distribución del ingreso">
        {parts.map((p) =>
          p.value > 0 ? (
            <span key={p.key} style={{ width: `${(p.value / base) * 100}%`, background: p.color }} title={p.label} />
          ) : null,
        )}
      </div>
      <ul className="legend">
        {parts.map((p) => {
          const ratio = income > 0 ? p.value / income : 0;
          const ok = p.better === 'lower' ? ratio <= p.target : ratio >= p.target;
          return (
            <li key={p.key}>
              <span className="legend__swatch" style={{ background: p.color }} aria-hidden />
              <span className="legend__label">{p.label}</span>
              <span className="legend__value">
                {money(p.value)} · <strong>{income > 0 ? formatPercent(ratio) : '—'}</strong>
              </span>
              <span className={`legend__target ${income > 0 ? (ok ? 'is-ok' : 'is-bad') : ''}`}>
                {income > 0 && (ok ? '✓ ' : '✗ ')}meta {p.better === 'lower' ? '≤' : '≥'} {formatPercent(p.target)}
              </span>
            </li>
          );
        })}
      </ul>
    </ChartCard>
  );
}
