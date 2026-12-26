import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import { Transform } from 'class-transformer';
import { IsEnum, IsHexColor, IsOptional, IsString, Length } from 'class-validator';
import { CategoryKind } from '../category.entity';

export class CreateCategoryDto {
  @ApiProperty({ example: 'Mascotas' })
  @IsString()
  @Length(1, 60)
  @Transform(({ value }) => (typeof value === 'string' ? value.trim() : value))
  name: string;

  @ApiPropertyOptional({ example: '🐶' })
  @IsOptional()
  @IsString()
  @Length(1, 16)
  icon?: string;

  @ApiPropertyOptional({ example: '#f59e0b' })
  @IsOptional()
  @IsHexColor()
  color?: string;

  @ApiPropertyOptional({ enum: CategoryKind, default: CategoryKind.Essential })
  @IsOptional()
  @IsEnum(CategoryKind)
  kind?: CategoryKind;
}
