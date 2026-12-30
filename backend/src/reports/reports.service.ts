import { BadRequestException, Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Between, Repository } from 'typeorm';
import { Expense } from '../expenses/expense.entity';
import { Income } from '../incomes/income.entity';
import {
  countDays,
  fortnightPeriod,
  MAX_RANGE_DAYS,
  monthPeriod,
  Period,
  PeriodType,
  previousPeriod,
  rangePeriod,
} from '../common/utils/period.util';
import { PeriodSelectionDto } from './dto/report-query.dto';
import { buildPeriodReport, round2, sum } from './period-report';
import { ExpenseItem, PeriodHistoryItem } from './report.types';

const localToday = () => {
  const now = new Date();
  return new Date(now.getTime() - now.getTimezoneOffset() * 60_000).toISOString().slice(0, 10);
};

const inRange = (date: string, p: Period) => date >= p.start && date <= p.end;

export function resolvePeriod({ type, date, from, to }: PeriodSelectionDto, today: string): Period {
  if (type === PeriodType.Month) return monthPeriod(date ?? today);
  if (type !== PeriodType.Range) return fortnightPeriod(date ?? today);

  if (!from || !to) throw new BadRequestException('Indica la fecha desde y la fecha hasta');
  const days = countDays(from, to);
  if (days < 1) throw new BadRequestException('La fecha desde no puede ser posterior a la fecha hasta');
  if (!(days <= MAX_RANGE_DAYS)) throw new BadRequestException(`El periodo no puede pasar de ${MAX_RANGE_DAYS} días`);
  return rangePeriod(from, to);
}

@Injectable()
export class ReportsService {
  constructor(
    @InjectRepository(Expense) private readonly expenses: Repository<Expense>,
    @InjectRepository(Income) private readonly incomes: Repository<Income>,
  ) {}

  async getPeriodReport(companyId: string, selection: PeriodSelectionDto, today?: string) {
    const currentDay = today ?? localToday();
    const period = resolvePeriod(selection, currentDay);
    const previous = previousPeriod(period);

    // Una consulta por tabla cubriendo ambos periodos.
    const [expenses, incomes] = await Promise.all([
      this.expenses.find({
        where: { companyId, date: Between(previous.start, period.end) },
        order: { date: 'ASC' },
      }),
      this.incomes.find({ where: { companyId, date: Between(previous.start, period.end) } }),
    ]);

    const items: ExpenseItem[] = expenses.map((e) => ({
      id: e.id,
      amount: e.amount,
      description: e.description,
      date: e.date,
      category: {
        id: e.category.id,
        name: e.category.name,
        icon: e.category.icon,
        color: e.category.color,
        kind: e.category.kind,
      },
    }));

    return buildPeriodReport({
      period,
      previous,
      today: currentDay,
      expenses: items.filter((e) => inRange(e.date, period)),
      previousExpenses: items.filter((e) => inRange(e.date, previous)),
      incomes: incomes.filter((i) => inRange(i.date, period)),
      previousIncomes: incomes.filter((i) => inRange(i.date, previous)),
    });
  }

  /** Totales de los últimos N periodos (del más antiguo al más reciente). */
  async getHistory(companyId: string, selection: PeriodSelectionDto, count = 6): Promise<PeriodHistoryItem[]> {
    const periods: Period[] = [resolvePeriod(selection, localToday())];
    while (periods.length < count) periods.unshift(previousPeriod(periods[0]));
    const from = periods[0].start;
    const to = periods[periods.length - 1].end;

    const [expenseRows, incomeRows] = await Promise.all([
      this.sumByDate(this.expenses, companyId, from, to),
      this.sumByDate(this.incomes, companyId, from, to),
    ]);

    return periods.map((p) => {
      const income = sum(incomeRows.filter((r) => inRange(r.date, p)).map((r) => r.total));
      const expenses = sum(expenseRows.filter((r) => inRange(r.date, p)).map((r) => r.total));
      return { start: p.start, end: p.end, label: p.label, income, expenses, balance: round2(income - expenses) };
    });
  }

  private async sumByDate(
    repo: Repository<Expense> | Repository<Income>,
    companyId: string,
    from: string,
    to: string,
  ) {
    const rows = await (repo as Repository<Expense>)
      .createQueryBuilder('t')
      .select("to_char(t.date, 'YYYY-MM-DD')", 'date')
      .addSelect('SUM(t.amount)', 'total')
      .where('t.company_id = :companyId', { companyId })
      .andWhere('t.date BETWEEN :from AND :to', { from, to })
      .groupBy('t.date')
      .getRawMany<{ date: string; total: string }>();
    return rows.map((r) => ({ date: r.date, total: Number(r.total) }));
  }
}
