import { SetMetadata } from '@nestjs/common';
import { UserRole } from '../../users/user-role.enum';

export const ROLES_KEY = 'roles';

/** Roles que pueden usar la ruta. En el método le gana al del controlador. Sin @Roles: cualquiera con sesión. */
export const Roles = (...roles: UserRole[]) => SetMetadata(ROLES_KEY, roles);
