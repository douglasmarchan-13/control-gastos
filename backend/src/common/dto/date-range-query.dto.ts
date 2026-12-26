import { ApiPropertyOptional } from '@nestjs/swagger';
import { IsISO8601, IsOptional } from 'class-validator';

export class DateRangeQueryDto {
  @ApiPropertyOptional({ example: '2026-12-01', description: 'Fecha inicial (inclusive)' })
  @IsOptional()
  @IsISO8601({ strict: true })
  from?: string;

  @ApiPropertyOptional({ example: '2026-12-15', description: 'Fecha final (inclusive)' })
  @IsOptional()
  @IsISO8601({ strict: true })
  to?: string;
}
