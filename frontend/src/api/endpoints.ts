import { http } from './client';
import type {
  BudgetInput,
  BudgetPlan,
  Category,
  CategoryInput,
  Company,
  CompanyInput,
  CompanyUser,
  CompanyUserInput,
  Expense,
  ExpenseInput,
  Income,
  IncomeInput,
  PeriodHistoryItem,
  PeriodReport,
  PeriodType,
  Session,
  User,
} from '../types';

export interface Range {
  from?: string;
  to?: string;
}

/** `date` para quincena o mes; `from` y `to` para un rango. */
export interface PeriodQuery extends Range {
  type: PeriodType;
  date?: string;
}

export const authApi = {
  login: (email: string, password: string) => http.post<Session>('/auth/login', { email, password }),
  me: () => http.get<User>('/me'),
  updateProfile: (data: { name?: string; currency?: string }) => http.patch<User>('/me', data),
};

export const adminApi = {
  companies: () => http.get<Company[]>('/admin/companies'),
  createCompany: (data: Partial<CompanyInput>) => http.post<Company>('/admin/companies', data),
  updateCompany: (id: string, data: Partial<CompanyInput>) => http.patch<Company>(`/admin/companies/${id}`, data),
  users: (companyId: string) => http.get<CompanyUser[]>(`/admin/companies/${companyId}/users`),
  createUser: (companyId: string, data: Partial<CompanyUserInput>) =>
    http.post<CompanyUser>(`/admin/companies/${companyId}/users`, data),
  updateUser: (id: string, data: Partial<CompanyUserInput>) => http.patch<CompanyUser>(`/admin/users/${id}`, data),
};

export const categoriesApi = {
  list: () => http.get<Category[]>('/categories'),
  create: (data: CategoryInput) => http.post<Category>('/categories', data),
  update: (id: string, data: Partial<CategoryInput>) => http.patch<Category>(`/categories/${id}`, data),
  remove: (id: string) => http.delete(`/categories/${id}`),
};

export const expensesApi = {
  list: (range: Range & { categoryId?: string }) => http.get<Expense[]>('/expenses', { ...range }),
  create: (data: ExpenseInput) => http.post<Expense>('/expenses', data),
  update: (id: string, data: Partial<ExpenseInput>) => http.patch<Expense>(`/expenses/${id}`, data),
  remove: (id: string) => http.delete(`/expenses/${id}`),
};

export const incomesApi = {
  list: (range: Range) => http.get<Income[]>('/incomes', { ...range }),
  create: (data: IncomeInput) => http.post<Income>('/incomes', data),
  update: (id: string, data: Partial<IncomeInput>) => http.patch<Income>(`/incomes/${id}`, data),
  remove: (id: string) => http.delete(`/incomes/${id}`),
};

export const budgetsApi = {
  plan: (query: PeriodQuery) => http.get<BudgetPlan>('/budgets', { ...query }),
  save: (categoryId: string, data: BudgetInput) => http.put<BudgetInput>(`/budgets/${categoryId}`, data),
  remove: (categoryId: string) => http.delete(`/budgets/${categoryId}`),
};

export const reportsApi = {
  period: (query: PeriodQuery, today: string) =>
    http.get<PeriodReport>('/reports/period', { ...query, today }),
  history: (query: PeriodQuery, count = 6) =>
    http.get<PeriodHistoryItem[]>('/reports/history', { ...query, count }),
};
