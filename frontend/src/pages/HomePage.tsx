import { useMemo } from 'react';
import { Link } from 'react-router-dom';
import { ArrowDownLeft, ArrowUpRight, ChevronRight, Minus, Plus } from 'lucide-react';
import { BudgetSummary } from '../components/BudgetSummary';
import { PeriodSwitcher } from '../components/PeriodSwitcher';
import { EmptyState, ErrorState, Loader } from '../components/States';
import { TransactionRow } from '../components/TransactionRow';
import { InsightCard } from '../components/InsightCard';
import { useAuth } from '../context/AuthContext';
import { usePeriod } from '../context/PeriodContext';
import { useTransactionSheet } from '../context/TransactionSheetContext';
import { useBudgetPlan, useExpenses, useIncomes, usePeriodReport } from '../hooks/queries';
import { useMoney } from '../hooks/useMoney';
import { dayLabel } from '../lib/dates';
import { formatPercent } from '../lib/format';
import { PERIOD_TEXT } from '../lib/periods';

export function HomePage() {
  const { user } = useAuth();
  const period = usePeriod();
  const text = PERIOD_TEXT[period.type];
  const money = useMoney();
  const openSheet = useTransactionSheet();
  const range = { from: period.start, to: period.end };

  const report = usePeriodReport(period.query);
  const plan = useBudgetPlan(period.query);
  const expenses = useExpenses(range);
  const incomes = useIncomes(range);

  const recent = useMemo(() => {
    const items = [
      ...(expenses.data ?? []).map((e) => ({ kind: 'expense' as const, item: e, sort: e.date + e.createdAt })),
      ...(incomes.data ?? []).map((i) => ({ kind: 'income' as const, item: i, sort: i.date + i.createdAt })),
    ];
    return items.sort((a, b) => b.sort.localeCompare(a.sort)).slice(0, 6);
  }, [expenses.data, incomes.data]);

  const r = report.data;
  const spentRatio = r && r.totals.income > 0 ? r.totals.expenses / r.totals.income : null;
  const topInsight = r?.insights.find((i) => i.level !== 'success') ?? r?.insights[0];

  return (
    <>
      <header className="page-header">
        <div>
          <p className="muted">Hola, {user?.name.split(' ')[0]} 👋</p>
          <h1>{text.title}</h1>
        </div>
      </header>
      <PeriodSwitcher />

      {report.isLoading && <Loader />}
      {report.error && <ErrorState error={report.error} onRetry={() => report.refetch()} />}

      {r && (
        <>
          <section className="hero">
            <p className="hero__label">Disponible</p>
            <p data-testid="inicio-disponible" className={`hero__value${r.totals.balance < 0 ? ' hero__value--negative' : ''}`}>
              {money(r.totals.balance)}
            </p>
            <div className="hero__row">
              <div>
                <span className="hero__pill hero__pill--in">
                  <ArrowDownLeft size={14} />
                </span>
                <span>
                  <small>Ingresos</small>
                  <strong data-testid="inicio-ingresos">{money(r.totals.income)}</strong>
                </span>
              </div>
              <div>
                <span className="hero__pill hero__pill--out">
                  <ArrowUpRight size={14} />
                </span>
                <span>
                  <small>Gastos</small>
                  <strong data-testid="inicio-gastos">{money(r.totals.expenses)}</strong>
                </span>
              </div>
            </div>
            {spentRatio !== null && (
              <div className="progress" aria-label={`Has gastado el ${formatPercent(spentRatio)} de tus ingresos`}>
                <div className="progress__track">
                  <span
                    className={`progress__bar${spentRatio > 1 ? ' progress__bar--over' : spentRatio > 0.8 ? ' progress__bar--warn' : ''}`}
                    style={{ width: `${Math.min(spentRatio, 1) * 100}%` }}
                  />
                </div>
                <small>Has gastado el {formatPercent(spentRatio)} de tus ingresos</small>
              </div>
            )}
            {r.period.isCurrent && (
              <p className="hero__foot">
                {r.period.remainingDays === 0
                  ? text.lastDay
                  : `Quedan ${r.period.remainingDays} días`}
                {r.projection?.dailyBudget != null && r.period.remainingDays > 0 && (
                  <> · puedes gastar <strong>{money(r.projection.dailyBudget)}</strong> por día</>
                )}
              </p>
            )}
          </section>

          <div className="quick-actions">
            <button className="btn btn--expense" onClick={() => openSheet({ type: 'expense' })}>
              <Minus size={18} /> Gasto
            </button>
            <button className="btn btn--income" onClick={() => openSheet({ type: 'income' })}>
              <Plus size={18} /> Ingreso
            </button>
          </div>

          {topInsight && (
            <Link to="/analisis" className="link-card">
              <InsightCard insight={topInsight} compact />
              <ChevronRight size={20} className="link-card__chevron" />
            </Link>
          )}

          {plan.data && <BudgetSummary plan={plan.data} />}

          {r.byCategory.length > 0 && (
            <section className="card">
              <header className="card__header">
                <h3 className="card__title">Mayores gastos</h3>
                <Link to="/analisis" className="link">
                  Ver análisis
                </Link>
              </header>
              <ul className="mini-cats">
                {r.byCategory.slice(0, 3).map((c) => (
                  <li key={c.categoryId}>
                    <span className="mini-cats__icon" style={{ background: `${c.color}22` }} aria-hidden>
                      {c.icon}
                    </span>
                    <span className="mini-cats__name">{c.name}</span>
                    <span className="mini-cats__share">{formatPercent(c.share)}</span>
                    <strong>{money(c.total)}</strong>
                  </li>
                ))}
              </ul>
            </section>
          )}

          <section className="card">
            <header className="card__header">
              <h3 className="card__title">Últimos movimientos</h3>
              <Link to="/movimientos" className="link">
                Ver todos
              </Link>
            </header>
            {recent.length === 0 ? (
              <EmptyState icon="🧾" title={`Aún no hay movimientos ${text.inThis}`}>
                <p className="muted">Toca el botón + para registrar tu primer gasto.</p>
              </EmptyState>
            ) : (
              <ul className="tx-list">
                {recent.map((m) =>
                  m.kind === 'expense' ? (
                    <TransactionRow
                      key={m.item.id}
                      kind="expense"
                      icon={m.item.category.icon}
                      color={m.item.category.color}
                      title={m.item.description}
                      subtitle={`${m.item.category.name} · ${dayLabel(m.item.date)}`}
                      amount={m.item.amount}
                      onClick={() => openSheet({ type: 'expense', item: m.item })}
                    />
                  ) : (
                    <TransactionRow
                      key={m.item.id}
                      kind="income"
                      icon="💰"
                      color="#16a34a"
                      title={m.item.description}
                      subtitle={`Ingreso · ${dayLabel(m.item.date)}`}
                      amount={m.item.amount}
                      onClick={() => openSheet({ type: 'income', item: m.item })}
                    />
                  ),
                )}
              </ul>
            )}
          </section>
        </>
      )}
    </>
  );
}
