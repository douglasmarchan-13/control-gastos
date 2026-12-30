import { ArrowDownRight, ArrowUpRight } from 'lucide-react';
import { AnalysisTabs } from '../components/AnalysisTabs';
import { BudgetSplit } from '../components/charts/BudgetSplit';
import { CategoryBars } from '../components/charts/CategoryBars';
import { DailyChart } from '../components/charts/DailyChart';
import { HistoryChart } from '../components/charts/HistoryChart';
import { InsightCard } from '../components/InsightCard';
import { PeriodSwitcher } from '../components/PeriodSwitcher';
import { EmptyState, ErrorState, Loader } from '../components/States';
import { usePeriod } from '../context/PeriodContext';
import { useHistory, usePeriodReport } from '../hooks/queries';
import { useMoney } from '../hooks/useMoney';
import { dayLabel } from '../lib/dates';
import { formatPercent } from '../lib/format';
import { PERIOD_TEXT } from '../lib/periods';

export function AnalysisPage() {
  const period = usePeriod();
  const money = useMoney();
  const report = usePeriodReport(period.query);
  const history = useHistory(period.query);
  const r = report.data;

  const potentialSavings = r?.insights.reduce((acc, i) => acc + (i.potentialSavings ?? 0), 0) ?? 0;
  const improvements = r?.insights.filter((i) => i.level !== 'success') ?? [];
  const wins = r?.insights.filter((i) => i.level === 'success') ?? [];

  return (
    <>
      <header className="page-header">
        <div>
          <h1>Análisis</h1>
          {r && <p className="muted">{r.period.label}</p>}
        </div>
      </header>
      <AnalysisTabs />
      <PeriodSwitcher />

      {report.isLoading && <Loader />}
      {report.error && <ErrorState error={report.error} onRetry={() => report.refetch()} />}

      {r && (
        <>
          <div className="tiles">
            <div className="tile">
              <small>Gastaste</small>
              <strong data-testid="analisis-gastaste">{money(r.totals.expenses)}</strong>
              {r.expenseChange !== null ? (
                <span data-testid="analisis-variacion" className={`delta ${r.expenseChange > 0 ? 'delta--up' : 'delta--down'}`}>
                  {r.expenseChange > 0 ? <ArrowUpRight size={14} /> : <ArrowDownRight size={14} />}
                  {formatPercent(r.expenseChange, true)} vs anterior
                </span>
              ) : (
                <span data-testid="analisis-variacion" className="delta">sin datos previos</span>
              )}
            </div>
            <div className="tile">
              <small>Ahorro</small>
              <strong data-testid="analisis-ahorro" className={r.totals.balance < 0 ? 'text-danger' : ''}>
                {r.totals.savingsRate !== null ? formatPercent(r.totals.savingsRate) : '—'}
              </strong>
              <span className="muted">{money(r.totals.balance)}</span>
            </div>
          </div>

          {r.projection && (
            <div className="tiles">
              <div className="tile">
                <small>Promedio diario</small>
                <strong>{money(r.projection.dailyAverage)}</strong>
                <span className="muted">gasto variable</span>
              </div>
              <div className="tile">
                <small>Proyección al cierre</small>
                <strong className={r.projection.projectedBalance < 0 ? 'text-danger' : ''}>
                  {money(r.projection.projectedExpenses)}
                </strong>
                <span className="muted">balance {money(r.projection.projectedBalance)}</span>
              </div>
            </div>
          )}

          <section className="section">
            <div className="section__header">
              <h2>Dónde puedes mejorar</h2>
              {potentialSavings > 0 && (
                <span className="badge badge--saving">Hasta {money(potentialSavings)}</span>
              )}
            </div>
            <div className="insights">
              {improvements.map((i) => (
                <InsightCard key={i.id} insight={i} />
              ))}
              {wins.map((i) => (
                <InsightCard key={i.id} insight={i} />
              ))}
            </div>
          </section>

          {r.totals.count === 0 ? (
            <EmptyState icon="📊" title={`Sin gastos ${PERIOD_TEXT[period.type].inThis}`}>
              <p className="muted">Cuando registres gastos verás aquí su análisis.</p>
            </EmptyState>
          ) : (
            <>
              <section className="card">
                <header className="card__header">
                  <div>
                    <h3 className="card__title">Tus 5 mayores gastos</h3>
                    <p className="card__subtitle">Los movimientos individuales más altos</p>
                  </div>
                </header>
                <ol className="top-list" data-testid="analisis-top-gastos">
                  {r.topExpenses.map((e, idx) => (
                    <li key={e.id}>
                      <span className="top-list__rank">{idx + 1}</span>
                      <span className="top-list__icon" aria-hidden>
                        {e.category.icon}
                      </span>
                      <span className="top-list__text">
                        <span>{e.description}</span>
                        <small>
                          {e.category.name} · {dayLabel(e.date)}
                        </small>
                      </span>
                      <strong>{money(e.amount)}</strong>
                    </li>
                  ))}
                </ol>
              </section>

              <CategoryBars items={r.byCategory} />
              <BudgetSplit
                income={r.totals.income}
                essential={r.totals.essential}
                discretionary={r.totals.discretionary}
              />
              <DailyChart daily={r.daily} dailyBudget={r.projection?.dailyBudget} />

              {r.smallExpenses.count > 0 && (
                <section className="card">
                  <h3 className="card__title">🐜 Gastos hormiga</h3>
                  <p className="muted">
                    {r.smallExpenses.count} gastos de hasta {money(r.smallExpenses.threshold)} que suman{' '}
                    <strong className="text-expense">{money(r.smallExpenses.total)}</strong>.
                  </p>
                </section>
              )}
            </>
          )}

          {history.data && <HistoryChart items={history.data} type={period.type} />}
        </>
      )}
    </>
  );
}
