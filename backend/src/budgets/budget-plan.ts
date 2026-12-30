import { CategoryKind } from '../categories/category.entity';
import { eachDay, getFortnight } from '../common/utils/fortnight.util';
import { LimitType } from './budget.entity';

/** Desde este uso del límite se avisa que está cerca del máximo. */
export const NEAR_LIMIT = 0.8;

/**
 * ok: por debajo del 80 %. near: del 80 % al 100 %. over: pasó el límite.
 * no-income: es un porcentaje y el periodo aún no tiene ingresos. none: sin límite.
 */
export type BudgetStatus = 'ok' | 'near' | 'over' | 'no-income' | 'none';

export interface BudgetPlanItem {
  categoryId: string;
  name: string;
  icon: string;
  color: string;
  kind: CategoryKind;
  /** Límite tal como se configuró; null si la categoría no tiene. */
  budget: { type: LimitType; value: number } | null;
  /** Límite en dinero para el periodo; null si no hay o no se puede calcular. */
  limit: number | null;
  spent: number;
  remaining: number | null;
  /** Proporción usada del límite (1 = 100 %). */
  ratio: number | null;
  status: BudgetStatus;
}

export interface BudgetPlan {
  period: { start: string; end: string };
  income: number;
  /** Suma de los límites y de lo gastado en las categorías que tienen uno calculable. */
  totals: { limit: number; spent: number };
  items: BudgetPlanItem[];
}

interface Input {
  period: { start: string; end: string };
  income: number;
  categories: { id: string; name: string; icon: string; color: string; kind: CategoryKind }[];
  budgets: { categoryId: string; type: LimitType; value: number }[];
  spentByCategory: Map<string, number>;
}

const round2 = (n: number) => Math.round(n * 100) / 100;

/**
 * Cuántas quincenas cubre el periodo: 1 una quincena, 2 un mes y la parte proporcional en un rango
 * libre. Los montos fijos son por quincena y se multiplican por este número.
 */
export const countFortnights = (start: string, end: string) =>
  eachDay(start, end).reduce((acc, day) => acc + 1 / getFortnight(day).totalDays, 0);

export function buildBudgetPlan({ period, income, categories, budgets, spentByCategory }: Input): BudgetPlan {
  const fortnights = countFortnights(period.start, period.end);
  const byCategory = new Map(budgets.map((b) => [b.categoryId, b]));

  const items = categories.map((c): BudgetPlanItem => {
    const budget = byCategory.get(c.id);
    const spent = spentByCategory.get(c.id) ?? 0;
    const base = { categoryId: c.id, name: c.name, icon: c.icon, color: c.color, kind: c.kind, spent };
    if (!budget) return { ...base, budget: null, limit: null, remaining: null, ratio: null, status: 'none' };

    const config = { type: budget.type, value: budget.value };
    const limit = budget.type === LimitType.Amount ? round2(budget.value * fortnights) : round2((income * budget.value) / 100);
    if (limit <= 0) return { ...base, budget: config, limit: null, remaining: null, ratio: null, status: 'no-income' };

    const ratio = spent / limit;
    const status = spent > limit ? 'over' : ratio >= NEAR_LIMIT ? 'near' : 'ok';
    return { ...base, budget: config, limit, remaining: round2(limit - spent), ratio, status };
  });

  // Primero lo más comprometido; luego lo que falta calcular y al final lo que no tiene límite.
  const rank = (i: BudgetPlanItem) => i.ratio ?? (i.status === 'no-income' ? -1 : -2);
  items.sort((a, b) => rank(b) - rank(a) || b.spent - a.spent || a.name.localeCompare(b.name, 'es'));

  const limited = items.filter((i) => i.limit !== null);
  return {
    period,
    income,
    totals: {
      limit: round2(limited.reduce((acc, i) => acc + i.limit!, 0)),
      spent: round2(limited.reduce((acc, i) => acc + i.spent, 0)),
    },
    items,
  };
}
