import { ConflictException, Injectable, NotFoundException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { Expense } from '../expenses/expense.entity';
import { Category } from './category.entity';
import { CreateCategoryDto } from './dto/create-category.dto';
import { UpdateCategoryDto } from './dto/update-category.dto';

@Injectable()
export class CategoriesService {
  constructor(
    @InjectRepository(Category) private readonly categories: Repository<Category>,
    @InjectRepository(Expense) private readonly expenses: Repository<Expense>,
  ) {}

  findAll(userId: string) {
    return this.categories.find({ where: { userId }, order: { name: 'ASC' } });
  }

  async findOne(userId: string, id: string) {
    const category = await this.categories.findOne({ where: { id, userId } });
    if (!category) throw new NotFoundException('Categoría no encontrada');
    return category;
  }

  async create(userId: string, dto: CreateCategoryDto) {
    await this.ensureUniqueName(userId, dto.name);
    return this.categories.save(this.categories.create({ ...dto, userId }));
  }

  async update(userId: string, id: string, dto: UpdateCategoryDto) {
    const category = await this.findOne(userId, id);
    if (dto.name && dto.name.toLowerCase() !== category.name.toLowerCase()) {
      await this.ensureUniqueName(userId, dto.name);
    }
    Object.assign(category, dto);
    return this.categories.save(category);
  }

  async remove(userId: string, id: string) {
    const category = await this.findOne(userId, id);
    const inUse = await this.expenses.count({ where: { categoryId: id, userId } });
    if (inUse > 0) {
      throw new ConflictException(
        `No se puede eliminar: la categoría tiene ${inUse} gasto(s) registrados`,
      );
    }
    await this.categories.remove(category);
  }

  private async ensureUniqueName(userId: string, name: string) {
    const exists = await this.categories
      .createQueryBuilder('c')
      .where('c.user_id = :userId', { userId })
      .andWhere('LOWER(c.name) = LOWER(:name)', { name })
      .getExists();
    if (exists) throw new ConflictException('Ya tienes una categoría con ese nombre');
  }
}
