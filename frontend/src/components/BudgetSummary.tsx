import { Link } from 'react-router-dom';
import { BudgetMeter } from './charts/BudgetMeters';
import type { BudgetPlan } from '../types';

/** Resumen del plan en el Inicio: las categorías más cerca de su máximo. */
export function BudgetSummary({ plan }: { plan: BudgetPlan }) {
  const limited = plan.items.filter((i) => i.budget);
  const alerts = limited.filter((i) => i.status === 'near' || i.status === 'over');
  return (
    <section className="card" data-testid="inicio-plan">
      <header className="card__header">
        <h3 className="card__title">Plan de gastos</h3>
        <Link to="/analisis/plan" className="link">
          {limited.length ? 'Ver plan' : 'Poner límites'}
        </Link>
      </header>
      {limited.length === 0 ? (
        <p className="muted">Define un máximo por categoría y te avisamos cuando estés cerca.</p>
      ) : (
        <>
          {alerts.length === 0 && <p className="muted">Ninguna categoría está cerca de su máximo.</p>}
          <ul className="hbars">
            {(alerts.length ? alerts : limited).slice(0, 3).map((item) => (
              <li key={item.categoryId} className="hbars__row">
                <BudgetMeter item={item} />
              </li>
            ))}
          </ul>
        </>
      )}
    </section>
  );
}
