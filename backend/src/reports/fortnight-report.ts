import { CategoryKind } from '../categories/category.entity';
import { eachDay, Fortnight } from '../common/utils/fortnight.util';
import { generateInsights } from './insights';
import { CategoryBreakdown, ExpenseItem, FortnightReport, IncomeItem } from './report.types';

const MONTHS = [
  'enero', 'febrero', 'marzo', 'abril', 'mayo', 'junio',
  'julio', 'agosto', 'septiembre', 'octubre', 'noviembre', 'diciembre',
];

export const round2 = (n: number) => Math.round((n + Number.EPSILON) * 100) / 100;
export const sum = (values: number[]) => round2(values.reduce((acc, v) => acc + v, 0));

export const fortnightLabel = (f: Fortnight) =>
  `${f.half === 1 ? '1ra' : '2da'} quincena de ${MONTHS[f.month - 1]} ${f.year}`;

const changeRatio = (current: number, previous: number) =>
  previous > 0 ? round2((current - previous) / previous) : null;

/** Umbral de "gasto hormiga": 1.5% del ingreso, o 30% del gasto promedio si no hay ingresos. */
export function smallExpenseThreshold(income: number, expenses: ExpenseItem[]) {
  if (income > 0) return Math.max(1, round2(income * 0.015));
  if (expenses.length === 0) return 0;
  const avg = sum(expenses.map((e) => e.amount)) / expenses.length;
  return Math.max(1, round2(avg * 0.3));
}

/** Un gasto se considera "grande y puntual" si supera el 15% del ingreso (o 25% del gasto total). */
export function largeExpenseThreshold(income: number, totalExpenses: number) {
  return income > 0 ? income * 0.15 : Math.max(1, totalExpenses * 0.25);
}

export interface BuildReportInput {
  fortnight: Fortnight;
  previous: Fortnight;
  today: string;
  expenses: ExpenseItem[];
  previousExpenses: ExpenseItem[];
  incomes: IncomeItem[];
  previousIncomes: IncomeItem[];
}

/** Construye el reporte de una quincena. Función pura: fácil de testear. */
export function buildFortnightReport(input: BuildReportInput): FortnightReport {
  const { fortnight: f, previous: p, today, expenses, previousExpenses } = input;

  const income = sum(input.incomes.map((i) => i.amount));
  const totalExpenses = sum(expenses.map((e) => e.amount));
  const previousIncome = sum(input.previousIncomes.map((i) => i.amount));
  const previousTotal = sum(previousExpenses.map((e) => e.amount));
  const balance = round2(income - totalExpenses);

  const byKind = (kind: CategoryKind) =>
    sum(expenses.filter((e) => e.category.kind === kind).map((e) => e.amount));

  // --- Desglose por categoría ---
  const prevByCategory = new Map<string, number>();
  for (const e of previousExpenses) {
    prevByCategory.set(e.category.id, (prevByCategory.get(e.category.id) ?? 0) + e.amount);
  }
  const map = new Map<string, CategoryBreakdown>();
  for (const e of expenses) {
    const current = map.get(e.category.id) ?? {
      categoryId: e.category.id,
      name: e.category.name,
      icon: e.category.icon,
      color: e.category.color,
      kind: e.category.kind,
      total: 0,
      count: 0,
      share: 0,
      previousTotal: round2(prevByCategory.get(e.category.id) ?? 0),
      change: null,
    };
    current.total = round2(current.total + e.amount);
    current.count += 1;
    map.set(e.category.id, current);
  }
  const byCategory = [...map.values()]
    .map((c) => ({
      ...c,
      share: totalExpenses > 0 ? c.total / totalExpenses : 0,
      change: changeRatio(c.total, c.previousTotal),
    }))
    .sort((a, b) => b.total - a.total);

  // --- Serie diaria ---
  const perDay = new Map<string, number>();
  for (const e of expenses) perDay.set(e.date, (perDay.get(e.date) ?? 0) + e.amount);
  const daily = eachDay(f.start, f.end).map((date) => ({ date, total: round2(perDay.get(date) ?? 0) }));

  // --- Progreso del periodo ---
  const isCurrent = today >= f.start && today <= f.end;
  const elapsedDays =
    today > f.end ? f.totalDays : today < f.start ? 0 : eachDay(f.start, today).length;
  const remainingDays = f.totalDays - elapsedDays;

  let projection: FortnightReport['projection'] = null;
  if (isCurrent && elapsedDays > 0) {
    // Los gastos grandes y puntuales (alquiler, matrícula...) no se repiten cada día:
    // se suman una vez y solo el gasto "variable" se proyecta a los días restantes.
    const oneOffThreshold = largeExpenseThreshold(income, totalExpenses);
    const variable = sum(expenses.filter((e) => e.amount < oneOffThreshold).map((e) => e.amount));
    const dailyAverage = round2(variable / elapsedDays);
    const projectedExpenses = round2(totalExpenses + dailyAverage * remainingDays);
    projection = {
      dailyAverage,
      projectedExpenses,
      projectedBalance: round2(income - projectedExpenses),
      dailyBudget: income > 0 && remainingDays > 0 ? round2(Math.max(0, balance) / remainingDays) : null,
    };
  }

  // --- Gastos hormiga ---
  const threshold = smallExpenseThreshold(income, expenses);
  const small = expenses.filter((e) => e.amount <= threshold);

  const report: FortnightReport = {
    period: {
      start: f.start,
      end: f.end,
      half: f.half,
      label: fortnightLabel(f),
      totalDays: f.totalDays,
      elapsedDays,
      remainingDays,
      isCurrent,
    },
    totals: {
      income,
      expenses: totalExpenses,
      balance,
      savingsRate: income > 0 ? round2(balance / income) : null,
      essential: byKind(CategoryKind.Essential),
      discretionary: byKind(CategoryKind.Discretionary),
      count: expenses.length,
    },
    previous: { start: p.start, end: p.end, income: previousIncome, expenses: previousTotal },
    expenseChange: changeRatio(totalExpenses, previousTotal),
    byCategory,
    topExpenses: [...expenses].sort((a, b) => b.amount - a.amount).slice(0, 5),
    daily,
    projection,
    smallExpenses: { threshold, count: small.length, total: sum(small.map((e) => e.amount)) },
    insights: [],
  };

  report.insights = generateInsights(report, expenses);
  return report;
}
