import { useMemo, useState } from 'react';
import { PeriodSwitcher } from '../components/PeriodSwitcher';
import { EmptyState, ErrorState, Loader } from '../components/States';
import { TransactionRow } from '../components/TransactionRow';
import { useAuth } from '../context/AuthContext';
import { usePeriod } from '../context/PeriodContext';
import { useTransactionSheet } from '../context/TransactionSheetContext';
import { useCategories, useExpenses, useIncomes } from '../hooks/queries';
import { useMoney } from '../hooks/useMoney';
import { dayLabel } from '../lib/dates';
import { PERIOD_TEXT } from '../lib/periods';

type Tab = 'expense' | 'income';

function groupByDate<T extends { date: string; amount: number }>(items: T[]) {
  const groups = new Map<string, { items: T[]; total: number }>();
  for (const item of items) {
    const g = groups.get(item.date) ?? { items: [], total: 0 };
    g.items.push(item);
    g.total += item.amount;
    groups.set(item.date, g);
  }
  return [...groups.entries()];
}

export function MovementsPage() {
  const { user } = useAuth();
  const isManager = user?.role === 'manager';
  const period = usePeriod();
  const money = useMoney();
  const openSheet = useTransactionSheet();
  const [tab, setTab] = useState<Tab>('expense');
  const [categoryId, setCategoryId] = useState<string | undefined>();
  const range = { from: period.start, to: period.end };

  const categories = useCategories();
  const expenses = useExpenses(range);
  const incomes = useIncomes(range, isManager);

  const filteredExpenses = useMemo(
    () => (expenses.data ?? []).filter((e) => !categoryId || e.categoryId === categoryId),
    [expenses.data, categoryId],
  );
  const usedCategories = useMemo(() => {
    const ids = new Set((expenses.data ?? []).map((e) => e.categoryId));
    return (categories.data ?? []).filter((c) => ids.has(c.id));
  }, [categories.data, expenses.data]);

  const query = tab === 'expense' ? expenses : incomes;
  const list = tab === 'expense' ? filteredExpenses : (incomes.data ?? []);
  const total = list.reduce((acc, i) => acc + i.amount, 0);

  return (
    <>
      <header className="page-header">
        <h1>{isManager ? 'Movimientos' : 'Mis gastos'}</h1>
      </header>
      <PeriodSwitcher />

      {isManager && (
        <div className="segmented" role="tablist">
          {(['expense', 'income'] as const).map((t) => (
            <button
              key={t}
              role="tab"
              aria-selected={tab === t}
              className={`segmented__item${tab === t ? ' segmented__item--active' : ''}`}
              onClick={() => setTab(t)}
            >
              {t === 'expense' ? 'Gastos' : 'Ingresos'}
            </button>
          ))}
        </div>
      )}

      {tab === 'expense' && usedCategories.length > 1 && (
        <div className="chips-scroll" role="group" aria-label="Filtrar por categoría">
          <button className={`chip${!categoryId ? ' chip--active' : ''}`} onClick={() => setCategoryId(undefined)}>
            Todas
          </button>
          {usedCategories.map((c) => (
            <button
              key={c.id}
              className={`chip${categoryId === c.id ? ' chip--active' : ''}`}
              onClick={() => setCategoryId((id) => (id === c.id ? undefined : c.id))}
            >
              {c.icon} {c.name}
            </button>
          ))}
        </div>
      )}

      <div className="total-bar" data-testid="movimientos-total">
        <span data-testid="movimientos-cantidad">{list.length} {list.length === 1 ? 'movimiento' : 'movimientos'}</span>
        <strong data-testid="movimientos-monto" className={tab === 'expense' ? 'text-expense' : 'text-income'}>{money(total)}</strong>
      </div>

      {query.isLoading && <Loader />}
      {query.error && <ErrorState error={query.error} onRetry={() => query.refetch()} />}
      {query.data && list.length === 0 && (
        <EmptyState icon={tab === 'expense' ? '🧾' : '💰'} title={`Sin ${tab === 'expense' ? 'gastos' : 'ingresos'} ${PERIOD_TEXT[period.type].inThis}`}>
          <button className="btn btn--primary" onClick={() => openSheet({ type: tab })}>
            Agregar {tab === 'expense' ? 'gasto' : 'ingreso'}
          </button>
        </EmptyState>
      )}

      {tab === 'expense'
        ? groupByDate(filteredExpenses).map(([date, g]) => (
            <section key={date} className="day-group">
              <h2 className="day-group__header">
                <span>{dayLabel(date)}</span>
                <span>{money(g.total)}</span>
              </h2>
              <ul className="tx-list card">
                {g.items.map((e) => (
                  <TransactionRow
                    key={e.id}
                    kind="expense"
                    icon={e.category.icon}
                    color={e.category.color}
                    title={e.description}
                    // El gerente ve quién registró los gastos que no son suyos.
                    subtitle={[e.category.name, e.createdBy.id !== user?.id && e.createdBy.name, e.note]
                      .filter(Boolean)
                      .join(' · ')}
                    amount={e.amount}
                    onClick={() => openSheet({ type: 'expense', item: e })}
                  />
                ))}
              </ul>
            </section>
          ))
        : groupByDate(incomes.data ?? []).map(([date, g]) => (
            <section key={date} className="day-group">
              <h2 className="day-group__header">
                <span>{dayLabel(date)}</span>
                <span>{money(g.total)}</span>
              </h2>
              <ul className="tx-list card">
                {g.items.map((i) => (
                  <TransactionRow
                    key={i.id}
                    kind="income"
                    icon="💰"
                    color="#16a34a"
                    title={i.description}
                    subtitle="Ingreso"
                    amount={i.amount}
                    onClick={() => openSheet({ type: 'income', item: i })}
                  />
                ))}
              </ul>
            </section>
          ))}
    </>
  );
}
