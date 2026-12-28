import { Injectable, UnauthorizedException } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { PassportStrategy } from '@nestjs/passport';
import { ExtractJwt, Strategy } from 'passport-jwt';
import { AuthUser } from '../common/decorators/current-user.decorator';
import { canAccess, UsersService } from '../users/users.service';

interface JwtPayload {
  sub: string;
}

@Injectable()
export class JwtStrategy extends PassportStrategy(Strategy) {
  constructor(
    config: ConfigService,
    private readonly usersService: UsersService,
  ) {
    super({
      jwtFromRequest: ExtractJwt.fromAuthHeaderAsBearerToken(),
      ignoreExpiration: false,
      secretOrKey: config.getOrThrow<string>('JWT_SECRET'),
    });
  }

  /**
   * Rol, empresa y estado se leen de la BD en cada petición (no del token): suspender una empresa,
   * desactivar a alguien o cambiarle el rol tiene efecto inmediato.
   */
  async validate(payload: JwtPayload): Promise<AuthUser> {
    const user = await this.usersService.findWithCompany(payload.sub);
    if (!user || !canAccess(user)) throw new UnauthorizedException('Tu sesión ya no es válida');
    return { id: user.id, email: user.email, role: user.role, companyId: user.companyId };
  }
}
