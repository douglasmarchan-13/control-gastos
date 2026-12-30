import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { budgetsApi, categoriesApi, expensesApi, incomesApi, reportsApi, type PeriodQuery, type Range } from '../api/endpoints';
import { todayIso } from '../lib/dates';
import type { BudgetInput, CategoryInput, ExpenseInput, IncomeInput } from '../types';

export const keys = {
  categories: ['categories'] as const,
  expenses: (range: Range) => ['expenses', range] as const,
  incomes: (range: Range) => ['incomes', range] as const,
  report: (query: PeriodQuery) => ['report', query] as const,
  history: (query: PeriodQuery) => ['history', query] as const,
  budgets: (query: PeriodQuery) => ['budgets', query] as const,
};

export const useCategories = () =>
  useQuery({ queryKey: keys.categories, queryFn: categoriesApi.list, staleTime: 5 * 60_000 });

export const useExpenses = (range: Range) =>
  useQuery({ queryKey: keys.expenses(range), queryFn: () => expensesApi.list(range) });

/** `enabled`: el registrador no tiene acceso a los ingresos. */
export const useIncomes = (range: Range, enabled = true) =>
  useQuery({ queryKey: keys.incomes(range), queryFn: () => incomesApi.list(range), enabled });

export const usePeriodReport = (query: PeriodQuery) =>
  useQuery({ queryKey: keys.report(query), queryFn: () => reportsApi.period(query, todayIso()) });

export const useHistory = (query: PeriodQuery) =>
  useQuery({ queryKey: keys.history(query), queryFn: () => reportsApi.history(query, 6) });

export const useBudgetPlan = (query: PeriodQuery) =>
  useQuery({ queryKey: keys.budgets(query), queryFn: () => budgetsApi.plan(query) });

export function useSaveBudget() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: ({ categoryId, data }: { categoryId: string; data: BudgetInput }) => budgetsApi.save(categoryId, data),
    onSuccess: () => qc.invalidateQueries({ queryKey: ['budgets'] }),
  });
}

export function useDeleteBudget() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: budgetsApi.remove,
    onSuccess: () => qc.invalidateQueries({ queryKey: ['budgets'] }),
  });
}

/** Tras cualquier cambio de movimientos se refrescan listas y reportes. */
function useInvalidateMovements() {
  const qc = useQueryClient();
  return () =>
    Promise.all(
      ['expenses', 'incomes', 'report', 'history', 'budgets'].map((k) => qc.invalidateQueries({ queryKey: [k] })),
    );
}

export function useSaveExpense() {
  const invalidate = useInvalidateMovements();
  return useMutation({
    mutationFn: ({ id, data }: { id?: string; data: ExpenseInput }) =>
      id ? expensesApi.update(id, data) : expensesApi.create(data),
    onSuccess: invalidate,
  });
}

export function useDeleteExpense() {
  const invalidate = useInvalidateMovements();
  return useMutation({ mutationFn: expensesApi.remove, onSuccess: invalidate });
}

export function useSaveIncome() {
  const invalidate = useInvalidateMovements();
  return useMutation({
    mutationFn: ({ id, data }: { id?: string; data: IncomeInput }) =>
      id ? incomesApi.update(id, data) : incomesApi.create(data),
    onSuccess: invalidate,
  });
}

export function useDeleteIncome() {
  const invalidate = useInvalidateMovements();
  return useMutation({ mutationFn: incomesApi.remove, onSuccess: invalidate });
}

export function useSaveCategory() {
  const qc = useQueryClient();
  const invalidate = useInvalidateMovements();
  return useMutation({
    mutationFn: ({ id, data }: { id?: string; data: CategoryInput }) =>
      id ? categoriesApi.update(id, data) : categoriesApi.create(data),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: keys.categories });
      invalidate();
    },
  });
}

export function useDeleteCategory() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: categoriesApi.remove,
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ['budgets'] });
      return qc.invalidateQueries({ queryKey: keys.categories });
    },
  });
}
