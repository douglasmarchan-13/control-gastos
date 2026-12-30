import { CircleAlert, CircleCheck, Info, TriangleAlert } from 'lucide-react';
import { ChartCard } from './ChartCard';
import { useMoney } from '../../hooks/useMoney';
import { formatPercent } from '../../lib/format';
import type { BudgetPlanItem, BudgetStatus } from '../../types';

const STATUS: Record<Exclude<BudgetStatus, 'none'>, { label: string; Icon: typeof Info }> = {
  ok: { label: 'Vas bien', Icon: CircleCheck },
  near: { label: 'Cerca del máximo', Icon: TriangleAlert },
  over: { label: 'Te pasaste', Icon: CircleAlert },
  'no-income': { label: 'Sin ingresos', Icon: Info },
};

/** Medidor de una categoría: el estado va con icono + texto + color (nunca solo color). */
export function BudgetMeter({ item }: { item: BudgetPlanItem }) {
  const money = useMoney();
  if (item.status === 'none' || !item.budget) return null;
  const { label, Icon } = STATUS[item.status];
  return (
    <>
      <span className="hbars__head">
        <span className="hbars__name">
          <span aria-hidden>{item.icon}</span> {item.name}
        </span>
        <span className={`budget-status budget-status--${item.status}`}>
          <Icon size={15} aria-hidden /> {label}
        </span>
      </span>
      <span className="hbars__track budget-track">
        <span
          className={`hbars__bar budget-bar budget-bar--${item.status}`}
          style={{ width: `${Math.min(item.ratio ?? 0, 1) * 100}%` }}
        />
      </span>
      <span className="hbars__meta">
        {item.limit === null || item.remaining === null || item.ratio === null ? (
          <span>
            Llevas {money(item.spent)} · registra tus ingresos para calcular el {item.budget.value}%
          </span>
        ) : (
          <>
            <span>
              {money(item.spent)} de {money(item.limit)} · <strong>{formatPercent(item.ratio)}</strong>
              {item.budget.type === 'percent' && ` · máx. ${item.budget.value}% del ingreso`}
            </span>
            <span>
              {item.remaining < 0 ? `${money(-item.remaining)} de más` : `Quedan ${money(item.remaining)}`}
            </span>
          </>
        )}
      </span>
    </>
  );
}

/** Gráfica del plan: una barra por categoría, de la más comprometida a la más holgada. */
export function BudgetMeters({ items, onSelect }: { items: BudgetPlanItem[]; onSelect: (item: BudgetPlanItem) => void }) {
  return (
    <ChartCard title="Gasto contra tu máximo" subtitle="La barra llena es el máximo. Toca una categoría para cambiarlo">
      <ul className="hbars">
        {items.map((item) => (
          <li key={item.categoryId}>
            <button className="budget-row" onClick={() => onSelect(item)} data-testid={`plan-${item.name}`}>
              <BudgetMeter item={item} />
            </button>
          </li>
        ))}
      </ul>
    </ChartCard>
  );
}
