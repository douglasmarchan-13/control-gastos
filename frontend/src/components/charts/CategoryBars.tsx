import { ArrowDownRight, ArrowUpRight } from 'lucide-react';
import { ChartCard } from './ChartCard';
import { useMoney } from '../../hooks/useMoney';
import { formatPercent } from '../../lib/format';
import type { CategoryBreakdown } from '../../types';

/** Ranking de categorías: barra con etiqueta directa (nombre, monto y %) en cada fila. */
export function CategoryBars({ items }: { items: CategoryBreakdown[] }) {
  const money = useMoney();
  const max = Math.max(...items.map((c) => c.total), 1);

  return (
    <ChartCard title="¿En qué se va tu dinero?" subtitle="Categorías ordenadas de mayor a menor">
      <ul className="hbars">
        {items.map((c) => (
          <li key={c.categoryId} className="hbars__row">
            <div className="hbars__head">
              <span className="hbars__name">
                <span aria-hidden>{c.icon}</span> {c.name}
                {c.kind === 'discretionary' && <span className="tag">no esencial</span>}
              </span>
              <span className="hbars__value">{money(c.total)}</span>
            </div>
            <div className="hbars__track">
              <span className="hbars__bar" style={{ width: `${(c.total / max) * 100}%`, background: c.color }} />
            </div>
            <div className="hbars__meta">
              <span>
                {formatPercent(c.share)} del total · {c.count} {c.count === 1 ? 'gasto' : 'gastos'}
              </span>
              {c.change !== null && Math.abs(c.change) >= 0.05 && (
                <span className={`delta ${c.change > 0 ? 'delta--up' : 'delta--down'}`}>
                  {c.change > 0 ? <ArrowUpRight size={14} /> : <ArrowDownRight size={14} />}
                  {formatPercent(c.change, true)} vs anterior
                </span>
              )}
              {c.change === null && <span className="delta">nuevo</span>}
            </div>
          </li>
        ))}
      </ul>
    </ChartCard>
  );
}
