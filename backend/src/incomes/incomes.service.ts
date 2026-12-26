import { Injectable, NotFoundException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { FindOptionsWhere, Repository } from 'typeorm';
import { DateRangeQueryDto } from '../common/dto/date-range-query.dto';
import { dateRangeWhere } from '../common/utils/date-range.util';
import { CreateIncomeDto } from './dto/create-income.dto';
import { UpdateIncomeDto } from './dto/update-income.dto';
import { Income } from './income.entity';

@Injectable()
export class IncomesService {
  constructor(@InjectRepository(Income) private readonly incomes: Repository<Income>) {}

  findAll(userId: string, range: DateRangeQueryDto) {
    const where: FindOptionsWhere<Income> = { userId };
    const date = dateRangeWhere(range);
    if (date) where.date = date;
    return this.incomes.find({ where, order: { date: 'DESC', createdAt: 'DESC' } });
  }

  async findOne(userId: string, id: string) {
    const income = await this.incomes.findOne({ where: { id, userId } });
    if (!income) throw new NotFoundException('Ingreso no encontrado');
    return income;
  }

  create(userId: string, dto: CreateIncomeDto) {
    return this.incomes.save(this.incomes.create({ ...dto, userId }));
  }

  async update(userId: string, id: string, dto: UpdateIncomeDto) {
    const income = await this.findOne(userId, id);
    Object.assign(income, dto);
    return this.incomes.save(income);
  }

  async remove(userId: string, id: string) {
    const income = await this.findOne(userId, id);
    await this.incomes.remove(income);
  }
}
