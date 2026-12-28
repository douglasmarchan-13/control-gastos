import { Controller, Get, Query } from '@nestjs/common';
import { ApiBearerAuth, ApiTags } from '@nestjs/swagger';
import { CurrentMember, Member } from '../common/decorators/current-user.decorator';
import { Roles } from '../common/decorators/roles.decorator';
import { FortnightQueryDto, HistoryQueryDto } from './dto/report-query.dto';
import { ReportsService } from './reports.service';
import { UserRole } from '../users/user-role.enum';

@ApiTags('Reportes')
@ApiBearerAuth()
@Roles(UserRole.Manager)
@Controller('reports')
export class ReportsController {
  constructor(private readonly reportsService: ReportsService) {}

  /** Resumen, mayores gastos y recomendaciones de la quincena. */
  @Get('fortnight')
  fortnight(@CurrentMember() user: Member, @Query() query: FortnightQueryDto) {
    return this.reportsService.getFortnightReport(user.companyId, query.date, query.today);
  }

  /** Evolución de ingresos/gastos de las últimas quincenas. */
  @Get('history')
  history(@CurrentMember() user: Member, @Query() query: HistoryQueryDto) {
    return this.reportsService.getHistory(user.companyId, query.date, query.count);
  }
}
