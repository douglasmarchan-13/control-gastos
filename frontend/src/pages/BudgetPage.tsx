import { useState } from 'react';
import { ChevronRight } from 'lucide-react';
import { AnalysisTabs } from '../components/AnalysisTabs';
import { BudgetSheet } from '../components/BudgetSheet';
import { BudgetMeters } from '../components/charts/BudgetMeters';
import { PeriodSwitcher } from '../components/PeriodSwitcher';
import { EmptyState, ErrorState, Loader } from '../components/States';
import { usePeriod } from '../context/PeriodContext';
import { useBudgetPlan } from '../hooks/queries';
import { useMoney } from '../hooks/useMoney';
import type { BudgetPlanItem } from '../types';

/** Plan de gastos: máximo por categoría (% del ingreso o monto fijo) y cuánto se lleva gastado. */
export function BudgetPage() {
  const period = usePeriod();
  const money = useMoney();
  const plan = useBudgetPlan(period.query);
  const [editing, setEditing] = useState<BudgetPlanItem | null>(null);
  const p = plan.data;

  const limited = p?.items.filter((i) => i.budget) ?? [];
  const unlimited = p?.items.filter((i) => !i.budget) ?? [];

  return (
    <>
      <header className="page-header">
        <h1>Plan de gastos</h1>
      </header>
      <AnalysisTabs />
      <PeriodSwitcher />

      {plan.isLoading && <Loader />}
      {plan.error && <ErrorState error={plan.error} onRetry={() => plan.refetch()} />}

      {p && (
        <>
          {limited.length === 0 ? (
            <EmptyState icon="🎯" title="Aún no tienes límites">
              <p className="muted">
                Elige una categoría y ponle un máximo: un porcentaje de tu ingreso o un monto fijo.
              </p>
            </EmptyState>
          ) : (
            <>
              <div className="tiles">
                <div className="tile">
                  <small>Gastado con límite</small>
                  <strong data-testid="plan-gastado">{money(p.totals.spent)}</strong>
                </div>
                <div className="tile">
                  <small>Máximo del plan</small>
                  <strong data-testid="plan-maximo">{money(p.totals.limit)}</strong>
                </div>
              </div>
              {p.income > 0 && p.totals.limit > p.income && (
                <p className="form__error" role="alert">
                  Tus límites suman más que tus ingresos del periodo ({money(p.income)}).
                </p>
              )}
              <BudgetMeters items={limited} onSelect={setEditing} />
            </>
          )}

          {unlimited.length > 0 && (
            <section className="section">
              <h2>Sin límite</h2>
              <ul className="card settings-list">
                {unlimited.map((c) => (
                  <li key={c.categoryId}>
                    <button className="settings-list__item" onClick={() => setEditing(c)}>
                      <span className="tx__icon" style={{ background: `${c.color}22` }} aria-hidden>
                        {c.icon}
                      </span>
                      <span className="settings-list__text">
                        {c.name}
                        <small>{c.spent > 0 ? `Llevas ${money(c.spent)}` : 'Sin gastos'} · poner límite</small>
                      </span>
                      <ChevronRight size={18} className="muted" />
                    </button>
                  </li>
                ))}
              </ul>
            </section>
          )}
        </>
      )}

      {editing && p && <BudgetSheet item={editing} income={p.income} onClose={() => setEditing(null)} />}
    </>
  );
}
