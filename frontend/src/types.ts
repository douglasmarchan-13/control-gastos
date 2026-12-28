export type CategoryKind = 'essential' | 'discretionary';

/** manager = gerente (ve todo lo de su empresa); employee = registrador (solo sus gastos). */
export type CompanyRole = 'manager' | 'employee';
export type UserRole = 'super_admin' | CompanyRole;

export const ROLE_LABELS: Record<UserRole, string> = {
  super_admin: 'Super administrador',
  manager: 'Gerente',
  employee: 'Registrador',
};

export interface User {
  id: string;
  name: string;
  email: string;
  role: UserRole;
  /** Moneda de su empresa; el super administrador no tiene. */
  currency: string | null;
  company: { id: string; name: string } | null;
}

export interface Company {
  id: string;
  name: string;
  currency: string;
  active: boolean;
  userCount: number;
}

export type CompanyInput = Pick<Company, 'name' | 'currency' | 'active'>;

export interface CompanyUser {
  id: string;
  name: string;
  email: string;
  role: CompanyRole;
  active: boolean;
}

export type CompanyUserInput = Omit<CompanyUser, 'id'> & { password: string };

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
  createdBy: { id: string; name: string };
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
