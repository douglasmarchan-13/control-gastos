import { ApiPropertyOptional } from '@nestjs/swagger';
import { Type } from 'class-transformer';
import { IsInt, IsISO8601, IsOptional, Max, Min } from 'class-validator';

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

export class HistoryQueryDto {
  @ApiPropertyOptional({ example: '2026-12-25' })
  @IsOptional()
  @IsISO8601({ strict: true })
  date?: string;

  @ApiPropertyOptional({ example: 6, minimum: 2, maximum: 24 })
  @IsOptional()
  @Type(() => Number)
  @IsInt()
  @Min(2)
  @Max(24)
  count?: number;
}
