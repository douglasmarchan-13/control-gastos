export type CategoryKind = 'essential' | 'discretionary';

export interface User {
  id: string;
  name: string;
  email: string;
  currency: string;
}

export interface Session {
  accessToken: string;
  user: User;
}

export interface Category {
  id: string;
  name: string;
  icon: string;
  color: string;
  kind: CategoryKind;
}

export interface Expense {
  id: string;
  amount: number;
  description: string;
  note: string | null;
  date: string;
  categoryId: string;
  category: Category;
  createdAt: string;
}

export interface Income {
  id: string;
  amount: number;
  description: string;
  date: string;
  createdAt: string;
}

export interface ExpenseInput {
  amount: number;
  description: string;
  note?: string;
  date: string;
  categoryId: string;
}

export interface IncomeInput {
  amount: number;
  description: string;
  date: string;
}

export type CategoryInput = Pick<Category, 'name' | 'icon' | 'color' | 'kind'>;

export type InsightLevel = 'danger' | 'warning' | 'info' | 'success';

export interface Insight {
  id: string;
  level: InsightLevel;
  title: string;
  message: string;
  potentialSavings?: number;
}

export interface CategoryBreakdown {
  categoryId: string;
  name: string;
  icon: string;
  color: string;
  kind: CategoryKind;
  total: number;
  count: number;
  share: number;
  previousTotal: number;
  change: number | null;
}

export interface FortnightReport {
  period: {
    start: string;
    end: string;
    half: 1 | 2;
    label: string;
    totalDays: number;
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
  topExpenses: {
    id: string;
    amount: number;
    description: string;
    date: string;
    category: Pick<Category, 'id' | 'name' | 'icon' | 'color' | 'kind'>;
  }[];
  daily: { date: string; total: number }[];
  projection: {
    dailyAverage: number;
    projectedExpenses: number;
    projectedBalance: number;
    dailyBudget: number | null;
  } | null;
  smallExpenses: { threshold: number; count: number; total: number };
  insights: Insight[];
}

export interface FortnightHistoryItem {
  start: string;
  end: string;
  label: string;
  income: number;
  expenses: number;
  balance: number;
}
