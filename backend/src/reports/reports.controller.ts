import { Controller, Get, Query } from '@nestjs/common';
import { ApiBearerAuth, ApiTags } from '@nestjs/swagger';
import { AuthUser, CurrentUser } from '../common/decorators/current-user.decorator';
import { FortnightQueryDto, HistoryQueryDto } from './dto/report-query.dto';
import { ReportsService } from './reports.service';

@ApiTags('Reportes')
@ApiBearerAuth()
@Controller('reports')
export class ReportsController {
  constructor(private readonly reportsService: ReportsService) {}

  /** Resumen, mayores gastos y recomendaciones de la quincena. */
  @Get('fortnight')
  fortnight(@CurrentUser() user: AuthUser, @Query() query: FortnightQueryDto) {
    return this.reportsService.getFortnightReport(user.id, query.date, query.today);
  }

  /** Evolución de ingresos/gastos de las últimas quincenas. */
  @Get('history')
  history(@CurrentUser() user: AuthUser, @Query() query: HistoryQueryDto) {
    return this.reportsService.getHistory(user.id, query.date, query.count);
  }
}
