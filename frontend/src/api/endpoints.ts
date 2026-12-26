import { http } from './client';
import type {
  Category,
  CategoryInput,
  Expense,
  ExpenseInput,
  FortnightHistoryItem,
  FortnightReport,
  Income,
  IncomeInput,
  Session,
  User,
} from '../types';

export interface Range {
  from?: string;
  to?: string;
}

export const authApi = {
  login: (email: string, password: string) => http.post<Session>('/auth/login', { email, password }),
  register: (name: string, email: string, password: string) =>
    http.post<Session>('/auth/register', { name, email, password }),
  me: () => http.get<User>('/me'),
  updateProfile: (data: Partial<Pick<User, 'name' | 'currency'>>) => http.patch<User>('/me', data),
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

export const reportsApi = {
  fortnight: (date: string, today: string) =>
    http.get<FortnightReport>('/reports/fortnight', { date, today }),
  history: (date: string, count = 6) =>
    http.get<FortnightHistoryItem[]>('/reports/history', { date, count }),
};
