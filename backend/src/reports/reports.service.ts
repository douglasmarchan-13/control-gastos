import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Between, Repository } from 'typeorm';
import { Expense } from '../expenses/expense.entity';
import { Income } from '../incomes/income.entity';
import { Fortnight, getFortnight, getPreviousFortnight } from '../common/utils/fortnight.util';
import { buildFortnightReport, fortnightLabel, round2, sum } from './fortnight-report';
import { ExpenseItem, FortnightHistoryItem } from './report.types';

const localToday = () => {
  const now = new Date();
  return new Date(now.getTime() - now.getTimezoneOffset() * 60_000).toISOString().slice(0, 10);
};

const inRange = (date: string, f: Fortnight) => date >= f.start && date <= f.end;

@Injectable()
export class ReportsService {
  constructor(
    @InjectRepository(Expense) private readonly expenses: Repository<Expense>,
    @InjectRepository(Income) private readonly incomes: Repository<Income>,
  ) {}

  async getFortnightReport(companyId: string, date?: string, today?: string) {
    const currentDay = today ?? localToday();
    const fortnight = getFortnight(date ?? currentDay);
    const previous = getPreviousFortnight(fortnight);

    // Una consulta por tabla cubriendo ambas quincenas.
    const [expenses, incomes] = await Promise.all([
      this.expenses.find({
        where: { companyId, date: Between(previous.start, fortnight.end) },
        order: { date: 'ASC' },
      }),
      this.incomes.find({ where: { companyId, date: Between(previous.start, fortnight.end) } }),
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

    return buildFortnightReport({
      fortnight,
      previous,
      today: currentDay,
      expenses: items.filter((e) => inRange(e.date, fortnight)),
      previousExpenses: items.filter((e) => inRange(e.date, previous)),
      incomes: incomes.filter((i) => inRange(i.date, fortnight)),
      previousIncomes: incomes.filter((i) => inRange(i.date, previous)),
    });
  }

  /** Totales de las últimas N quincenas (de la más antigua a la más reciente). */
  async getHistory(companyId: string, date?: string, count = 6): Promise<FortnightHistoryItem[]> {
    const periods: Fortnight[] = [getFortnight(date ?? localToday())];
    while (periods.length < count) periods.unshift(getPreviousFortnight(periods[0]));
    const from = periods[0].start;
    const to = periods[periods.length - 1].end;

    const [expenseRows, incomeRows] = await Promise.all([
      this.sumByDate(this.expenses, companyId, from, to),
      this.sumByDate(this.incomes, companyId, from, to),
    ]);

    return periods.map((p) => {
      const income = sum(incomeRows.filter((r) => inRange(r.date, p)).map((r) => r.total));
      const expenses = sum(expenseRows.filter((r) => inRange(r.date, p)).map((r) => r.total));
      return { start: p.start, end: p.end, label: fortnightLabel(p), income, expenses, balance: round2(income - expenses) };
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
