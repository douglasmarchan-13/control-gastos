import { BadRequestException, Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Between, Repository } from 'typeorm';
import { CategoriesService } from '../categories/categories.service';
import { Expense } from '../expenses/expense.entity';
import { Income } from '../incomes/income.entity';
import { PeriodSelectionDto } from '../reports/dto/report-query.dto';
import { resolvePeriod } from '../reports/reports.service';
import { Budget, LimitType } from './budget.entity';
import { BudgetPlan, buildBudgetPlan } from './budget-plan';
import { SaveBudgetDto } from './dto/budget.dto';

const localToday = () => {
  const now = new Date();
  return new Date(now.getTime() - now.getTimezoneOffset() * 60_000).toISOString().slice(0, 10);
};

@Injectable()
export class BudgetsService {
  constructor(
    @InjectRepository(Budget) private readonly budgets: Repository<Budget>,
    @InjectRepository(Expense) private readonly expenses: Repository<Expense>,
    @InjectRepository(Income) private readonly incomes: Repository<Income>,
    private readonly categoriesService: CategoriesService,
  ) {}

  /** Cuánto se ha gastado de cada categoría contra su límite en el periodo. */
  async getPlan(companyId: string, selection: PeriodSelectionDto): Promise<BudgetPlan> {
    const { start, end } = resolvePeriod(selection, localToday());
    const [categories, budgets, income, spent] = await Promise.all([
      this.categoriesService.findAll(companyId),
      this.budgets.find({ where: { companyId } }),
      this.incomes.sum('amount', { companyId, date: Between(start, end) }),
      this.expenses
        .createQueryBuilder('e')
        .select('e.category_id', 'categoryId')
        .addSelect('SUM(e.amount)', 'total')
        .where('e.company_id = :companyId', { companyId })
        .andWhere('e.date BETWEEN :start AND :end', { start, end })
        .groupBy('e.category_id')
        .getRawMany<{ categoryId: string; total: string }>(),
    ]);

    return buildBudgetPlan({
      period: { start, end },
      income: Number(income ?? 0),
      categories,
      budgets,
      spentByCategory: new Map(spent.map((s) => [s.categoryId, Number(s.total)])),
    });
  }

  /** Crea o reemplaza el límite de la categoría. */
  async save(companyId: string, categoryId: string, { type, value }: SaveBudgetDto) {
    if (type === LimitType.Percent && value > 100) {
      throw new BadRequestException('El porcentaje no puede ser mayor a 100');
    }
    await this.categoriesService.findOne(companyId, categoryId);
    await this.budgets.upsert({ categoryId, companyId, type, value }, ['categoryId']);
    return { categoryId, type, value };
  }

  async remove(companyId: string, categoryId: string) {
    await this.categoriesService.findOne(companyId, categoryId);
    await this.budgets.delete({ categoryId, companyId });
  }
}
