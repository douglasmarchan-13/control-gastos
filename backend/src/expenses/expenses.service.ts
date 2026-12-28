import { Injectable, NotFoundException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { FindOptionsWhere, Repository } from 'typeorm';
import { CategoriesService } from '../categories/categories.service';
import { Member } from '../common/decorators/current-user.decorator';
import { dateRangeWhere } from '../common/utils/date-range.util';
import { UserRole } from '../users/user-role.enum';
import { CreateExpenseDto } from './dto/create-expense.dto';
import { ExpenseQueryDto } from './dto/expense-query.dto';
import { UpdateExpenseDto } from './dto/update-expense.dto';
import { Expense } from './expense.entity';

/** Lo que alcanza a ver cada quien: el gerente, toda su empresa; el registrador, solo lo que registró. */
const visibleTo = (member: Member): FindOptionsWhere<Expense> => ({
  companyId: member.companyId,
  ...(member.role !== UserRole.Manager && { userId: member.id }),
});

/** Del usuario que registró el gasto solo viajan su id y su nombre. */
const toView = ({ user, ...expense }: Expense) => ({
  ...expense,
  createdBy: { id: user.id, name: user.name },
});

@Injectable()
export class ExpensesService {
  constructor(
    @InjectRepository(Expense) private readonly expenses: Repository<Expense>,
    private readonly categoriesService: CategoriesService,
  ) {}

  async findAll(member: Member, query: ExpenseQueryDto) {
    const where = visibleTo(member);
    const date = dateRangeWhere(query);
    if (date) where.date = date;
    if (query.categoryId) where.categoryId = query.categoryId;
    const expenses = await this.expenses.find({
      where,
      relations: { user: true },
      order: { date: 'DESC', createdAt: 'DESC' },
    });
    return expenses.map(toView);
  }

  async findOne(member: Member, id: string) {
    const expense = await this.expenses.findOne({
      where: { ...visibleTo(member), id },
      relations: { user: true },
    });
    if (!expense) throw new NotFoundException('Gasto no encontrado');
    return toView(expense);
  }

  async create(member: Member, dto: CreateExpenseDto) {
    // Verifica que la categoría pertenezca a la empresa.
    await this.categoriesService.findOne(member.companyId, dto.categoryId);
    const saved = await this.expenses.save(
      this.expenses.create({ ...dto, companyId: member.companyId, userId: member.id }),
    );
    return this.findOne(member, saved.id);
  }

  async update(member: Member, id: string, dto: UpdateExpenseDto) {
    const expense = await this.getEntity(member, id);
    if (dto.categoryId && dto.categoryId !== expense.categoryId) {
      expense.category = await this.categoriesService.findOne(member.companyId, dto.categoryId);
    }
    Object.assign(expense, dto);
    await this.expenses.save(expense);
    return this.findOne(member, id);
  }

  async remove(member: Member, id: string) {
    await this.expenses.remove(await this.getEntity(member, id));
  }

  private async getEntity(member: Member, id: string) {
    const expense = await this.expenses.findOne({ where: { ...visibleTo(member), id } });
    if (!expense) throw new NotFoundException('Gasto no encontrado');
    return expense;
  }
}
