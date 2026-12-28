import { ApiProperty, ApiPropertyOptional, PartialType } from '@nestjs/swagger';
import { Transform } from 'class-transformer';
import { IsBoolean, IsISO4217CurrencyCode, IsOptional, IsString, Length } from 'class-validator';

export class CreateCompanyDto {
  @ApiProperty({ example: 'Comercial Andina' })
  @IsString()
  @Length(2, 100, { message: 'El nombre de la empresa debe tener entre 2 y 100 caracteres' })
  @Transform(({ value }) => (typeof value === 'string' ? value.trim() : value))
  name: string;

  @ApiPropertyOptional({ example: 'USD', description: 'Código de moneda ISO 4217' })
  @IsOptional()
  @IsISO4217CurrencyCode({ message: 'La moneda no es válida' })
  currency?: string;
}

export class UpdateCompanyDto extends PartialType(CreateCompanyDto) {
  @ApiPropertyOptional({ description: 'false suspende la empresa: nadie de ella puede entrar' })
  @IsOptional()
  @IsBoolean()
  active?: boolean;
}
