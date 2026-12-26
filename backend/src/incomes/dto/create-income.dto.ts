import { ApiProperty } from '@nestjs/swagger';
import { Transform } from 'class-transformer';
import { IsISO8601, IsNumber, IsPositive, IsString, Length, Max } from 'class-validator';

export class CreateIncomeDto {
  @ApiProperty({ example: 1200.5 })
  @IsNumber({ maxDecimalPlaces: 2 }, { message: 'El monto debe tener máximo 2 decimales' })
  @IsPositive({ message: 'El monto debe ser mayor a 0' })
  @Max(9_999_999_999)
  amount: number;

  @ApiProperty({ example: 'Salario quincena' })
  @IsString()
  @Length(1, 120)
  @Transform(({ value }) => (typeof value === 'string' ? value.trim() : value))
  description: string;

  @ApiProperty({ example: '2026-12-15' })
  @IsISO8601({ strict: true }, { message: 'La fecha debe tener formato YYYY-MM-DD' })
  date: string;
}
