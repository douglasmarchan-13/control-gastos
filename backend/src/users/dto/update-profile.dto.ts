import { ApiPropertyOptional } from '@nestjs/swagger';
import { IsISO4217CurrencyCode, IsOptional, IsString, Length } from 'class-validator';

export class UpdateProfileDto {
  @ApiPropertyOptional({ example: 'Douglas' })
  @IsOptional()
  @IsString()
  @Length(2, 100)
  name?: string;

  @ApiPropertyOptional({ example: 'USD', description: 'Código de moneda ISO 4217' })
  @IsOptional()
  @IsISO4217CurrencyCode()
  currency?: string;
}
