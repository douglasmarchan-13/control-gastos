import { CategoryKind } from '../categories/category.entity';
import { fortnightPeriod, monthPeriod, previousPeriod } from '../common/utils/period.util';
import { buildPeriodReport } from './period-report';
import { ExpenseItem } from './report.types';

const food = { id: 'food', name: 'Comida', icon: '🛒', color: '#0f0', kind: CategoryKind.Essential };
const fun = { id: 'fun', name: 'Ocio', icon: '🎮', color: '#f0f', kind: CategoryKind.Discretionary };
const coffee = { id: 'coffee', name: 'Café', icon: '☕', color: '#a60', kind: CategoryKind.Discretionary };

let seq = 0;
const exp = (amount: number, date: string, category = food, description = 'x'): ExpenseItem => ({
  id: String(++seq),
  amount,
  date,
  description,
  category,
});

const period = fortnightPeriod('2026-12-20');
const previous = previousPeriod(period);

const build = (overrides: Partial<Parameters<typeof buildPeriodReport>[0]> = {}) =>
  buildPeriodReport({
    period,
    previous,
    today: '2027-01-05', // quincena ya cerrada
    expenses: [],
    previousExpenses: [],
    incomes: [],
    previousIncomes: [],
    ...overrides,
  });

describe('buildPeriodReport', () => {
  it('calcula totales, balance y tasa de ahorro', () => {
    const r = build({
      incomes: [{ amount: 1000, date: '2026-12-16' }],
      expenses: [exp(300.1, '2026-12-17'), exp(99.9, '2026-12-18', fun)],
    });
    expect(r.totals).toMatchObject({
      income: 1000,
      expenses: 400,
      balance: 600,
      savingsRate: 0.6,
      essential: 300.1,
      discretionary: 99.9,
      count: 2,
    });
    expect(r.period.label).toBe('2da quincena de diciembre 2026');
    expect(r.daily).toHaveLength(16);
  });

  it('ordena categorías y calcula la variación vs la quincena anterior', () => {
    const r = build({
      expenses: [exp(200, '2026-12-17', fun), exp(100, '2026-12-18', food)],
      previousExpenses: [exp(100, '2026-12-05', fun)],
    });
    expect(r.byCategory.map((c) => c.categoryId)).toEqual(['fun', 'food']);
    expect(r.byCategory[0]).toMatchObject({ previousTotal: 100, change: 1 });
    expect(r.byCategory[1].change).toBeNull();
    expect(r.expenseChange).toBe(2);
  });

  it('proyecta el gasto cuando la quincena está en curso', () => {
    const r = build({
      today: '2026-12-20', // 5 días transcurridos de 16
      incomes: [{ amount: 1000, date: '2026-12-16' }],
      expenses: ['16', '17', '18', '19', '20'].map((d) => exp(100, `2026-12-${d}`)),
    });
    expect(r.period).toMatchObject({ isCurrent: true, elapsedDays: 5, remainingDays: 11 });
    expect(r.projection).toMatchObject({ dailyAverage: 100, projectedExpenses: 1600, projectedBalance: -600 });
    expect(r.insights.map((i) => i.id)).toContain('projection-deficit');
  });

  it('no proyecta los gastos grandes y puntuales (ej. alquiler)', () => {
    const r = build({
      today: '2026-12-20',
      incomes: [{ amount: 1000, date: '2026-12-16' }],
      expenses: [exp(400, '2026-12-16', food, 'Alquiler'), exp(50, '2026-12-18')],
    });
    // 400 >= 15% del ingreso: se suma una vez; solo los 50 variables se proyectan.
    expect(r.projection).toMatchObject({ dailyAverage: 10, projectedExpenses: 560, projectedBalance: 440 });
  });

  it('alerta déficit y exceso de gastos no esenciales', () => {
    const r = build({
      incomes: [{ amount: 500, date: '2026-12-16' }],
      expenses: [exp(400, '2026-12-17', fun), exp(200, '2026-12-18', food)],
    });
    const ids = r.insights.map((i) => i.id);
    expect(ids[0]).toBe('deficit');
    expect(ids).toContain('discretionary-high');
    expect(r.insights.find((i) => i.id === 'discretionary-high')?.potentialSavings).toBe(250);
  });

  it('detecta gastos hormiga', () => {
    const smalls = Array.from({ length: 6 }, (_, i) => exp(3, `2026-12-${17 + i}`, coffee));
    const r = build({
      incomes: [{ amount: 1000, date: '2026-12-16' }],
      expenses: [...smalls, exp(100, '2026-12-25')],
    });
    expect(r.smallExpenses).toEqual({ threshold: 15, count: 6, total: 18 });
    expect(r.insights.map((i) => i.id)).toContain('small-expenses');
  });

  it('analiza un mes completo y sus textos hablan del mes', () => {
    const month = monthPeriod('2026-12-20');
    const r = build({
      period: month,
      previous: previousPeriod(month),
      expenses: [exp(100, '2026-12-02'), exp(50, '2026-12-30')],
      previousExpenses: [exp(300, '2026-11-10')],
    });
    expect(r.period).toMatchObject({ type: 'month', label: 'diciembre 2026', half: null });
    expect(r.daily).toHaveLength(31);
    expect(r.expenseChange).toBe(-0.5);
    const messages = r.insights.map((i) => i.message).join(' ');
    expect(messages).toContain('este mes');
    expect(messages).toContain('respecto al mes anterior');
    expect(messages).not.toContain('quincena');
  });

  it('sugiere empezar cuando no hay datos', () => {
    expect(build().insights).toEqual([expect.objectContaining({ id: 'empty' })]);
  });
});
