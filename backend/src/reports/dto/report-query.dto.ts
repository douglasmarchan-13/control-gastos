import { ApiPropertyOptional } from '@nestjs/swagger';
import { Type } from 'class-transformer';
import { IsEnum, IsInt, IsISO8601, IsOptional, Max, Min } from 'class-validator';
import { DateRangeQueryDto } from '../../common/dto/date-range-query.dto';
import { PeriodType } from '../../common/utils/period.util';

export class FortnightQueryDto {
  @ApiPropertyOptional({
    example: '2026-12-20',
    description: 'Cualquier fecha dentro de la quincena a analizar. Por defecto, hoy.',
  })
  @IsOptional()
  @IsISO8601({ strict: true })
  date?: string;

  @ApiPropertyOptional({ example: '2026-12-25', description: 'Fecha de hoy según el cliente (zona horaria local).' })
  @IsOptional()
  @IsISO8601({ strict: true })
  today?: string;
}

/** Periodo elegido: `date` para quincena o mes; `from` y `to` (heredados) para un rango. */
export class PeriodSelectionDto extends DateRangeQueryDto {
  @ApiPropertyOptional({ enum: PeriodType, default: PeriodType.Fortnight })
  @IsOptional()
  @IsEnum(PeriodType)
  type?: PeriodType;

  @ApiPropertyOptional({
    example: '2026-12-20',
    description: 'Cualquier fecha dentro de la quincena o del mes. Por defecto, hoy.',
  })
  @IsOptional()
  @IsISO8601({ strict: true })
  date?: string;
}

export class PeriodQueryDto extends PeriodSelectionDto {
  @ApiPropertyOptional({ example: '2026-12-25', description: 'Fecha de hoy según el cliente (zona horaria local).' })
  @IsOptional()
  @IsISO8601({ strict: true })
  today?: string;
}

export class HistoryQueryDto extends PeriodSelectionDto {
  @ApiPropertyOptional({ example: 6, minimum: 2, maximum: 24 })
  @IsOptional()
  @Type(() => Number)
  @IsInt()
  @Min(2)
  @Max(24)
  count?: number;
}
