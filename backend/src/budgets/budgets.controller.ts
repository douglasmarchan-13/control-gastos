import { Body, Controller, Delete, Get, HttpCode, HttpStatus, Param, ParseUUIDPipe, Put, Query } from '@nestjs/common';
import { ApiBearerAuth, ApiTags } from '@nestjs/swagger';
import { CurrentMember, Member } from '../common/decorators/current-user.decorator';
import { Roles } from '../common/decorators/roles.decorator';
import { PeriodSelectionDto } from '../reports/dto/report-query.dto';
import { UserRole } from '../users/user-role.enum';
import { BudgetsService } from './budgets.service';
import { SaveBudgetDto } from './dto/budget.dto';

@ApiTags('Plan de gastos')
@ApiBearerAuth()
@Roles(UserRole.Manager)
@Controller('budgets')
export class BudgetsController {
  constructor(private readonly budgetsService: BudgetsService) {}

  /** Todas las categorías con su límite y lo gastado en la quincena, el mes o el rango. */
  @Get()
  plan(@CurrentMember() user: Member, @Query() query: PeriodSelectionDto) {
    return this.budgetsService.getPlan(user.companyId, query);
  }

  /** Fija el límite de una categoría (reemplaza el anterior). */
  @Put(':categoryId')
  save(
    @CurrentMember() user: Member,
    @Param('categoryId', ParseUUIDPipe) categoryId: string,
    @Body() dto: SaveBudgetDto,
  ) {
    return this.budgetsService.save(user.companyId, categoryId, dto);
  }

  @Delete(':categoryId')
  @HttpCode(HttpStatus.NO_CONTENT)
  remove(@CurrentMember() user: Member, @Param('categoryId', ParseUUIDPipe) categoryId: string) {
    return this.budgetsService.remove(user.companyId, categoryId);
  }
}
