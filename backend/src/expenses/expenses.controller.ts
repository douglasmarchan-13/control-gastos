import {
  Body,
  Controller,
  Delete,
  Get,
  HttpCode,
  HttpStatus,
  Param,
  ParseUUIDPipe,
  Patch,
  Post,
  Query,
} from '@nestjs/common';
import { ApiBearerAuth, ApiTags } from '@nestjs/swagger';
import { CurrentMember, Member } from '../common/decorators/current-user.decorator';
import { Roles } from '../common/decorators/roles.decorator';
import { CreateExpenseDto } from './dto/create-expense.dto';
import { ExpenseQueryDto } from './dto/expense-query.dto';
import { UpdateExpenseDto } from './dto/update-expense.dto';
import { ExpensesService } from './expenses.service';
import { UserRole } from '../users/user-role.enum';

@ApiTags('Gastos')
@ApiBearerAuth()
@Roles(UserRole.Manager, UserRole.Employee)
@Controller('expenses')
export class ExpensesController {
  constructor(private readonly expensesService: ExpensesService) {}

  @Get()
  findAll(@CurrentMember() user: Member, @Query() query: ExpenseQueryDto) {
    return this.expensesService.findAll(user, query);
  }

  @Get(':id')
  findOne(@CurrentMember() user: Member, @Param('id', ParseUUIDPipe) id: string) {
    return this.expensesService.findOne(user, id);
  }

  @Post()
  create(@CurrentMember() user: Member, @Body() dto: CreateExpenseDto) {
    return this.expensesService.create(user, dto);
  }

  @Patch(':id')
  update(
    @CurrentMember() user: Member,
    @Param('id', ParseUUIDPipe) id: string,
    @Body() dto: UpdateExpenseDto,
  ) {
    return this.expensesService.update(user, id, dto);
  }

  @Delete(':id')
  @HttpCode(HttpStatus.NO_CONTENT)
  remove(@CurrentMember() user: Member, @Param('id', ParseUUIDPipe) id: string) {
    return this.expensesService.remove(user, id);
  }
}
