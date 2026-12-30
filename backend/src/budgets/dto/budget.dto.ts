import { ApiProperty } from '@nestjs/swagger';
import { IsEnum, IsNumber, IsPositive, Max } from 'class-validator';
import { LimitType } from '../budget.entity';

export class SaveBudgetDto {
  @ApiProperty({ enum: LimitType, description: 'percent: % del ingreso del periodo; amount: monto fijo por quincena' })
  @IsEnum(LimitType, { message: 'El tipo de límite debe ser percent o amount' })
  type: LimitType;

  @ApiProperty({ example: 15 })
  @IsNumber({ maxDecimalPlaces: 2 }, { message: 'El límite debe tener máximo 2 decimales' })
  @IsPositive({ message: 'El límite debe ser mayor a 0' })
  @Max(9_999_999_999)
  value: number;
}
