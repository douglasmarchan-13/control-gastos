import { Controller, Get, Query } from '@nestjs/common';
import { ApiBearerAuth, ApiTags } from '@nestjs/swagger';
import { CurrentMember, Member } from '../common/decorators/current-user.decorator';
import { Roles } from '../common/decorators/roles.decorator';
import { FortnightQueryDto, HistoryQueryDto, PeriodQueryDto } from './dto/report-query.dto';
import { ReportsService } from './reports.service';
import { UserRole } from '../users/user-role.enum';

@ApiTags('Reportes')
@ApiBearerAuth()
@Roles(UserRole.Manager)
@Controller('reports')
export class ReportsController {
  constructor(private readonly reportsService: ReportsService) {}

  /** Resumen, mayores gastos y recomendaciones de una quincena, un mes o un rango de fechas. */
  @Get('period')
  period(@CurrentMember() user: Member, @Query() query: PeriodQueryDto) {
    return this.reportsService.getPeriodReport(user.companyId, query, query.today);
  }

  /** Igual que `period` con `type=fortnight`. */
  @Get('fortnight')
  fortnight(@CurrentMember() user: Member, @Query() query: FortnightQueryDto) {
    return this.reportsService.getPeriodReport(user.companyId, { date: query.date }, query.today);
  }

  /** Evolución de ingresos/gastos de los últimos periodos (quincenas, meses o rangos de igual duración). */
  @Get('history')
  history(@CurrentMember() user: Member, @Query() query: HistoryQueryDto) {
    return this.reportsService.getHistory(user.companyId, query, query.count);
  }
}
