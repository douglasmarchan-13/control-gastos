import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { Expense } from '../expenses/expense.entity';
import { Income } from '../incomes/income.entity';
import { ReportsController } from './reports.controller';
import { ReportsService } from './reports.service';

@Module({
  imports: [TypeOrmModule.forFeature([Expense, Income])],
  controllers: [ReportsController],
  providers: [ReportsService],
})
export class ReportsModule {}
