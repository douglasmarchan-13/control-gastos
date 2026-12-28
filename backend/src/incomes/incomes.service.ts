import { Injectable, NotFoundException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { FindOptionsWhere, Repository } from 'typeorm';
import { Member } from '../common/decorators/current-user.decorator';
import { DateRangeQueryDto } from '../common/dto/date-range-query.dto';
import { dateRangeWhere } from '../common/utils/date-range.util';
import { CreateIncomeDto } from './dto/create-income.dto';
import { UpdateIncomeDto } from './dto/update-income.dto';
import { Income } from './income.entity';

@Injectable()
export class IncomesService {
  constructor(@InjectRepository(Income) private readonly incomes: Repository<Income>) {}

  findAll(member: Member, range: DateRangeQueryDto) {
    const where: FindOptionsWhere<Income> = { companyId: member.companyId };
    const date = dateRangeWhere(range);
    if (date) where.date = date;
    return this.incomes.find({ where, order: { date: 'DESC', createdAt: 'DESC' } });
  }

  async findOne(member: Member, id: string) {
    const income = await this.incomes.findOne({ where: { id, companyId: member.companyId } });
    if (!income) throw new NotFoundException('Ingreso no encontrado');
    return income;
  }

  create(member: Member, dto: CreateIncomeDto) {
    return this.incomes.save(this.incomes.create({ ...dto, companyId: member.companyId, userId: member.id }));
  }

  async update(member: Member, id: string, dto: UpdateIncomeDto) {
    const income = await this.findOne(member, id);
    Object.assign(income, dto);
    return this.incomes.save(income);
  }

  async remove(member: Member, id: string) {
    const income = await this.findOne(member, id);
    await this.incomes.remove(income);
  }
}
