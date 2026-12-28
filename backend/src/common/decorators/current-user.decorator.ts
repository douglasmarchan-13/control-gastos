import { createParamDecorator, ExecutionContext, ForbiddenException } from '@nestjs/common';
import { UserRole } from '../../users/user-role.enum';

export interface AuthUser {
  id: string;
  email: string;
  role: UserRole;
  companyId: string | null;
}

/** Usuario que pertenece a una empresa (gerente o registrador). */
export interface Member extends AuthUser {
  companyId: string;
}

/** Inyecta el usuario autenticado en el handler. */
export const CurrentUser = createParamDecorator(
  (_data: unknown, ctx: ExecutionContext): AuthUser => ctx.switchToHttp().getRequest().user,
);

/**
 * Como @CurrentUser(), pero garantiza que haya empresa: los datos de una empresa nunca se
 * consultan sin su companyId.
 */
export const CurrentMember = createParamDecorator((_data: unknown, ctx: ExecutionContext): Member => {
  const user: AuthUser = ctx.switchToHttp().getRequest().user;
  if (!user.companyId) throw new ForbiddenException('Tu cuenta no pertenece a ninguna empresa');
  return { ...user, companyId: user.companyId };
});
