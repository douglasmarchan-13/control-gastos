import { Injectable, NotFoundException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { FindOptionsWhere, Repository } from 'typeorm';
import { CategoriesService } from '../categories/categories.service';
import { dateRangeWhere } from '../common/utils/date-range.util';
import { CreateExpenseDto } from './dto/create-expense.dto';
import { ExpenseQueryDto } from './dto/expense-query.dto';
import { UpdateExpenseDto } from './dto/update-expense.dto';
import { Expense } from './expense.entity';

@Injectable()
export class ExpensesService {
  constructor(
    @InjectRepository(Expense) private readonly expenses: Repository<Expense>,
    private readonly categoriesService: CategoriesService,
  ) {}

  findAll(userId: string, query: ExpenseQueryDto) {
    const where: FindOptionsWhere<Expense> = { userId };
    const date = dateRangeWhere(query);
    if (date) where.date = date;
    if (query.categoryId) where.categoryId = query.categoryId;
    return this.expenses.find({ where, order: { date: 'DESC', createdAt: 'DESC' } });
  }

  async findOne(userId: string, id: string) {
    const expense = await this.expenses.findOne({ where: { id, userId } });
    if (!expense) throw new NotFoundException('Gasto no encontrado');
    return expense;
  }

  async create(userId: string, dto: CreateExpenseDto) {
    // Verifica que la categoría pertenezca al usuario.
    await this.categoriesService.findOne(userId, dto.categoryId);
    const saved = await this.expenses.save(this.expenses.create({ ...dto, userId }));
    return this.findOne(userId, saved.id);
  }

  async update(userId: string, id: string, dto: UpdateExpenseDto) {
    const expense = await this.findOne(userId, id);
    if (dto.categoryId && dto.categoryId !== expense.categoryId) {
      expense.category = await this.categoriesService.findOne(userId, dto.categoryId);
    }
    Object.assign(expense, dto);
    await this.expenses.save(expense);
    return this.findOne(userId, id);
  }

  async remove(userId: string, id: string) {
    const expense = await this.findOne(userId, id);
    await this.expenses.remove(expense);
  }
}
