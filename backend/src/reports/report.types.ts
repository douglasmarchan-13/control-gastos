import { CategoryKind } from '../categories/category.entity';
import { Period } from '../common/utils/period.util';

export type InsightLevel = 'danger' | 'warning' | 'info' | 'success';

export interface Insight {
  id: string;
  level: InsightLevel;
  title: string;
  message: string;
  /** Ahorro estimado si se aplica la recomendación (en la moneda del usuario). */
  potentialSavings?: number;
}

/** Datos mínimos que necesita el análisis (desacoplado de las entidades). */
export interface ExpenseItem {
  id: string;
  amount: number;
  description: string;
  date: string;
  category: { id: string; name: string; icon: string; color: string; kind: CategoryKind };
}

export interface IncomeItem {
  amount: number;
  date: string;
}

export interface CategoryBreakdown {
  categoryId: string;
  name: string;
  icon: string;
  color: string;
  kind: CategoryKind;
  total: number;
  count: number;
  /** Proporción del total de gastos (0..1). */
  share: number;
  previousTotal: number;
  /** Variación vs. periodo anterior (0.25 = +25%). null si antes no hubo gasto. */
  change: number | null;
}

export interface PeriodReport {
  period: Period & {
    elapsedDays: number;
    remainingDays: number;
    isCurrent: boolean;
  };
  totals: {
    income: number;
    expenses: number;
    balance: number;
    savingsRate: number | null;
    essential: number;
    discretionary: number;
    count: number;
  };
  previous: { start: string; end: string; income: number; expenses: number };
  expenseChange: number | null;
  byCategory: CategoryBreakdown[];
  topExpenses: ExpenseItem[];
  daily: { date: string; total: number }[];
  projection: { dailyAverage: number; projectedExpenses: number; projectedBalance: number; dailyBudget: number | null } | null;
  smallExpenses: { threshold: number; count: number; total: number };
  insights: Insight[];
}

export interface PeriodHistoryItem {
  start: string;
  end: string;
  label: string;
  income: number;
  expenses: number;
  balance: number;
}
