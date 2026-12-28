import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { categoriesApi, expensesApi, incomesApi, reportsApi, type Range } from '../api/endpoints';
import { todayIso } from '../lib/dates';
import type { CategoryInput, ExpenseInput, IncomeInput } from '../types';

export const keys = {
  categories: ['categories'] as const,
  expenses: (range: Range) => ['expenses', range] as const,
  incomes: (range: Range) => ['incomes', range] as const,
  report: (date: string) => ['report', date] as const,
  history: (date: string) => ['history', date] as const,
};

export const useCategories = () =>
  useQuery({ queryKey: keys.categories, queryFn: categoriesApi.list, staleTime: 5 * 60_000 });

export const useExpenses = (range: Range) =>
  useQuery({ queryKey: keys.expenses(range), queryFn: () => expensesApi.list(range) });

/** `enabled`: el registrador no tiene acceso a los ingresos. */
export const useIncomes = (range: Range, enabled = true) =>
  useQuery({ queryKey: keys.incomes(range), queryFn: () => incomesApi.list(range), enabled });

export const useFortnightReport = (date: string) =>
  useQuery({ queryKey: keys.report(date), queryFn: () => reportsApi.fortnight(date, todayIso()) });

export const useHistory = (date: string) =>
  useQuery({ queryKey: keys.history(date), queryFn: () => reportsApi.history(date, 6) });

/** Tras cualquier cambio de movimientos se refrescan listas y reportes. */
function useInvalidateMovements() {
  const qc = useQueryClient();
  return () =>
    Promise.all(
      ['expenses', 'incomes', 'report', 'history'].map((k) => qc.invalidateQueries({ queryKey: [k] })),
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
    onSuccess: () => qc.invalidateQueries({ queryKey: keys.categories }),
  });
}
