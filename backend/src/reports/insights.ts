import { CategoryKind } from '../categories/category.entity';
import { weekday } from '../common/utils/fortnight.util';
import { PeriodType } from '../common/utils/period.util';
import { ExpenseItem, PeriodReport, Insight, InsightLevel } from './report.types';

const WEEKDAYS = ['domingos', 'lunes', 'martes', 'miércoles', 'jueves', 'viernes', 'sábados'];
const LEVEL_ORDER: Record<InsightLevel, number> = { danger: 0, warning: 1, info: 2, success: 3 };

const pct = (ratio: number) => `${Math.round(ratio * 100)}%`;
const money = (n: number) => n.toLocaleString('es', { minimumFractionDigits: 2, maximumFractionDigits: 2 });
const round2 = (n: number) => Math.round(n * 100) / 100;

/** Cómo se nombra el periodo dentro de los mensajes. */
const WORDS = {
  [PeriodType.Fortnight]: {
    this: 'esta quincena',
    the: 'la quincena',
    ofThe: 'de la quincena',
    last: 'la quincena pasada',
    toPrevious: 'a la quincena anterior',
    per: 'por quincena',
    each: 'cada quincena',
  },
  [PeriodType.Month]: {
    this: 'este mes',
    the: 'el mes',
    ofThe: 'del mes',
    last: 'el mes pasado',
    toPrevious: 'al mes anterior',
    per: 'por mes',
    each: 'cada mes',
  },
  [PeriodType.Range]: {
    this: 'este periodo',
    the: 'el periodo',
    ofThe: 'del periodo',
    last: 'el periodo anterior',
    toPrevious: 'al periodo anterior',
    per: 'en un periodo igual',
    each: 'cada periodo',
  },
};

/** Regla 50/30/20: necesidades ≤ 50%, deseos ≤ 30%, ahorro ≥ 20% del ingreso. */
export const RULE = { essential: 0.5, discretionary: 0.3, savings: 0.2 };

/**
 * Genera recomendaciones a partir del reporte. Cada regla es independiente y
 * solo se dispara cuando hay datos suficientes para que el consejo sea útil.
 */
export function generateInsights(report: PeriodReport, expenses: ExpenseItem[]): Insight[] {
  const insights: Insight[] = [];
  const { totals, byCategory, projection, previous, smallExpenses } = report;
  const { income } = totals;
  const words = WORDS[report.period.type];

  if (totals.count === 0 && income === 0) {
    return [
      {
        id: 'empty',
        level: 'info',
        title: 'Empieza a registrar',
        message: `Agrega tus ingresos y tus gastos del día a día para ver tu análisis ${words.ofThe}.`,
      },
    ];
  }

  // 1. Sin ingresos registrados
  if (income === 0 && totals.count > 0) {
    insights.push({
      id: 'no-income',
      level: 'info',
      title: 'Registra tus ingresos',
      message:
        `No tienes ingresos en ${words.this}. Agrégalos para calcular tu tasa de ahorro y saber si vas dentro de tu presupuesto.`,
    });
  }

  // 2. Déficit
  if (income > 0 && totals.balance < 0) {
    insights.push({
      id: 'deficit',
      level: 'danger',
      title: 'Gastaste más de lo que ganaste',
      message: `Tus gastos superan tus ingresos por ${money(-totals.balance)}. Revisa las categorías no esenciales para recortar primero.`,
      potentialSavings: round2(-totals.balance),
    });
  }

  // 3. Proyección del periodo en curso
  if (projection && income > 0 && totals.balance >= 0 && projection.projectedBalance < 0) {
    insights.push({
      id: 'projection-deficit',
      level: 'warning',
      title: 'A este ritmo no te alcanza',
      message:
        `Gastas en promedio ${money(projection.dailyAverage)} por día; terminarías ${words.the} con un déficit de ${money(-projection.projectedBalance)}.` +
        (projection.dailyBudget !== null
          ? ` Intenta no pasar de ${money(projection.dailyBudget)} diarios los ${report.period.remainingDays} días restantes.`
          : ''),
    });
  }

  // 4. Tasa de ahorro
  if (income > 0 && totals.savingsRate !== null && totals.balance >= 0) {
    if (totals.savingsRate < 0.1) {
      insights.push({
        id: 'low-savings',
        level: 'warning',
        title: 'Ahorro bajo',
        message: `Estás ahorrando el ${pct(totals.savingsRate)} de tus ingresos. La meta recomendada es al menos ${pct(RULE.savings)}: serían ${money(income * RULE.savings)} ${words.this}.`,
        potentialSavings: round2(income * RULE.savings - totals.balance),
      });
    } else if (totals.savingsRate >= RULE.savings && !report.period.isCurrent) {
      insights.push({
        id: 'good-savings',
        level: 'success',
        title: '¡Buen trabajo ahorrando!',
        message: `Ahorraste el ${pct(totals.savingsRate)} de tus ingresos (${money(totals.balance)}). Considera mover ese dinero a una cuenta de ahorro o fondo de emergencia.`,
      });
    }
  }

  // 5. Regla 50/30/20 sobre el ingreso
  if (income > 0) {
    const discretionaryRatio = totals.discretionary / income;
    if (discretionaryRatio > RULE.discretionary) {
      const excess = round2(totals.discretionary - income * RULE.discretionary);
      insights.push({
        id: 'discretionary-high',
        level: 'warning',
        title: 'Muchos gastos no esenciales',
        message: `Tus gastos no esenciales son el ${pct(discretionaryRatio)} de tus ingresos (lo recomendado es máximo ${pct(RULE.discretionary)}). Bajarlos al ${pct(RULE.discretionary)} te ahorraría ${money(excess)}.`,
        potentialSavings: excess,
      });
    }
    const essentialRatio = totals.essential / income;
    if (essentialRatio > RULE.essential) {
      insights.push({
        id: 'essential-high',
        level: 'info',
        title: 'Gastos fijos elevados',
        message: `Tus gastos esenciales consumen el ${pct(essentialRatio)} de tus ingresos (ideal ≤ ${pct(RULE.essential)}). Revisa servicios, planes o deudas que puedas renegociar.`,
      });
    }
  }

  // 6. La categoría no esencial más pesada: es donde más fácil se puede recortar
  const topDiscretionary = byCategory.find((c) => c.kind === CategoryKind.Discretionary);
  if (topDiscretionary && topDiscretionary.share >= 0.15 && totals.count >= 3) {
    const saving = round2(topDiscretionary.total * 0.2);
    insights.push({
      id: `concentration-${topDiscretionary.categoryId}`,
      level: 'warning',
      title: `${topDiscretionary.icon} ${topDiscretionary.name}: tu mayor gasto no esencial`,
      message: `Representa el ${pct(topDiscretionary.share)} de lo que gastaste (${money(topDiscretionary.total)} en ${topDiscretionary.count} compras). Reducirlo un 20% te ahorraría ${money(saving)} ${words.per}.`,
      potentialSavings: saving,
    });
  }

  // 7. Categorías que crecieron vs. periodo anterior
  const minRelevant = Math.max(1, totals.expenses * 0.05);
  byCategory
    .filter((c) => c.change !== null && c.change >= 0.25 && c.total - c.previousTotal >= minRelevant)
    .sort((a, b) => b.total - b.previousTotal - (a.total - a.previousTotal))
    .slice(0, 2)
    .forEach((c) => {
      const diff = round2(c.total - c.previousTotal);
      insights.push({
        id: `growth-${c.categoryId}`,
        level: c.kind === CategoryKind.Discretionary ? 'warning' : 'info',
        title: `Subió ${c.icon} ${c.name}`,
        message: `Gastaste ${pct(c.change!)} más que ${words.last} (+${money(diff)}).`,
        potentialSavings: c.kind === CategoryKind.Discretionary ? diff : undefined,
      });
    });

  // 8. Gastos hormiga
  if (smallExpenses.count >= 5 && totals.expenses > 0 && smallExpenses.total / totals.expenses >= 0.05) {
    insights.push({
      id: 'small-expenses',
      level: 'warning',
      title: 'Cuidado con los gastos hormiga',
      message: `Tuviste ${smallExpenses.count} gastos pequeños (≤ ${money(smallExpenses.threshold)}) que suman ${money(smallExpenses.total)}, el ${pct(smallExpenses.total / totals.expenses)} del total. Recortar la mitad te ahorraría ${money(smallExpenses.total / 2)}.`,
      potentialSavings: round2(smallExpenses.total / 2),
    });
  }

  // 9. Día de la semana con más gasto no esencial
  const discretionary = expenses.filter((e) => e.category.kind === CategoryKind.Discretionary);
  if (discretionary.length >= 4 && totals.discretionary > 0) {
    const perWeekday = new Array<number>(7).fill(0);
    discretionary.forEach((e) => (perWeekday[weekday(e.date)] += e.amount));
    const maxDay = perWeekday.indexOf(Math.max(...perWeekday));
    const share = perWeekday[maxDay] / totals.discretionary;
    if (share >= 0.35) {
      insights.push({
        id: 'weekday-pattern',
        level: 'info',
        title: `Los ${WEEKDAYS[maxDay]} gastas más en antojos`,
        message: `El ${pct(share)} de tus gastos no esenciales ocurre los ${WEEKDAYS[maxDay]}. Planificar ese día con un límite fijo puede ayudarte.`,
      });
    }
  }

  // 10. Un solo gasto no esencial muy grande
  const biggest = report.topExpenses.find((e) => e.category.kind === CategoryKind.Discretionary);
  if (biggest && totals.count >= 3 && biggest.amount / totals.expenses >= 0.2) {
    insights.push({
      id: 'big-expense',
      level: 'info',
      title: 'Un gasto pesó mucho',
      message: `"${biggest.description}" (${money(biggest.amount)}) representa el ${pct(biggest.amount / totals.expenses)} de tus gastos. Si es recurrente, considera ahorrar para él en ${words.each}.`,
    });
  }

  // 11. Mejora vs. periodo anterior
  if (report.expenseChange !== null && report.expenseChange <= -0.1 && !report.period.isCurrent) {
    insights.push({
      id: 'improvement',
      level: 'success',
      title: 'Gastaste menos que antes',
      message: `Redujiste tus gastos un ${pct(-report.expenseChange)} respecto ${words.toPrevious} (${money(previous.expenses)} → ${money(totals.expenses)}).`,
    });
  }

  if (insights.length === 0) {
    insights.push({
      id: 'on-track',
      level: 'success',
      title: 'Vas por buen camino',
      message: `No detectamos alertas en ${words.this}. ¡Sigue registrando tus gastos!`,
    });
  }

  return insights.sort((a, b) => LEVEL_ORDER[a.level] - LEVEL_ORDER[b.level]);
}
