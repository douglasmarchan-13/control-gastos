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

  findAll(companyId: string) {
    return this.categories.find({ where: { companyId }, order: { name: 'ASC' } });
  }

  async findOne(companyId: string, id: string) {
    const category = await this.categories.findOne({ where: { id, companyId } });
    if (!category) throw new NotFoundException('Categoría no encontrada');
    return category;
  }

  async create(companyId: string, dto: CreateCategoryDto) {
    await this.ensureUniqueName(companyId, dto.name);
    return this.categories.save(this.categories.create({ ...dto, companyId }));
  }

  async update(companyId: string, id: string, dto: UpdateCategoryDto) {
    const category = await this.findOne(companyId, id);
    if (dto.name && dto.name.toLowerCase() !== category.name.toLowerCase()) {
      await this.ensureUniqueName(companyId, dto.name);
    }
    Object.assign(category, dto);
    return this.categories.save(category);
  }

  async remove(companyId: string, id: string) {
    const category = await this.findOne(companyId, id);
    const inUse = await this.expenses.count({ where: { categoryId: id, companyId } });
    if (inUse > 0) {
      throw new ConflictException(
        `No se puede eliminar: la categoría tiene ${inUse} gasto(s) registrados`,
      );
    }
    await this.categories.remove(category);
  }

  private async ensureUniqueName(companyId: string, name: string) {
    const exists = await this.categories
      .createQueryBuilder('c')
      .where('c.company_id = :companyId', { companyId })
      .andWhere('LOWER(c.name) = LOWER(:name)', { name })
      .getExists();
    if (exists) throw new ConflictException('Ya tienes una categoría con ese nombre');
  }
}
