import { ApiProperty, ApiPropertyOptional, OmitType, PartialType } from '@nestjs/swagger';
import { Transform } from 'class-transformer';
import { IsBoolean, IsEmail, IsIn, IsOptional, IsString, Length, MaxLength, MinLength } from 'class-validator';
import { UserRole } from '../../users/user-role.enum';

const COMPANY_ROLES = [UserRole.Manager, UserRole.Employee] as const;
type CompanyRole = (typeof COMPANY_ROLES)[number];

export class CreateUserDto {
  @ApiProperty({ example: 'Ana López' })
  @IsString()
  @Length(2, 100, { message: 'El nombre debe tener entre 2 y 100 caracteres' })
  @Transform(({ value }) => (typeof value === 'string' ? value.trim() : value))
  name: string;

  @ApiProperty({ example: 'ana@empresa.com' })
  @IsEmail({}, { message: 'El correo no es válido' })
  @MaxLength(160)
  @Transform(({ value }) => (typeof value === 'string' ? value.trim().toLowerCase() : value))
  email: string;

  @ApiProperty({ example: 'MiClaveSegura123', minLength: 8 })
  @IsString()
  @MinLength(8, { message: 'La contraseña debe tener al menos 8 caracteres' })
  @MaxLength(72)
  password: string;

  @ApiProperty({ enum: COMPANY_ROLES })
  @IsIn(COMPANY_ROLES, { message: 'El rol debe ser gerente (manager) o registrador (employee)' })
  role: CompanyRole;
}

/** El correo no se cambia: identifica a la persona. `password` restablece su contraseña. */
export class UpdateUserDto extends PartialType(OmitType(CreateUserDto, ['email'] as const)) {
  @ApiPropertyOptional()
  @IsOptional()
  @IsBoolean()
  active?: boolean;
}
