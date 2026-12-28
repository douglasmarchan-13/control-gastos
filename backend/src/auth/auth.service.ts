import { ForbiddenException, Injectable, UnauthorizedException } from '@nestjs/common';
import { JwtService } from '@nestjs/jwt';
import * as bcrypt from 'bcryptjs';
import { canAccess, toProfile, UsersService } from '../users/users.service';
import { LoginDto } from './dto/login.dto';

@Injectable()
export class AuthService {
  constructor(
    private readonly usersService: UsersService,
    private readonly jwtService: JwtService,
  ) {}

  async login(dto: LoginDto) {
    const user = await this.usersService.findByEmailWithPassword(dto.email);
    const valid = user && (await bcrypt.compare(dto.password, user.passwordHash));
    if (!user || !valid) throw new UnauthorizedException('Correo o contraseña incorrectos');
    // Solo se informa a quien ya demostró ser el dueño de la cuenta.
    if (!canAccess(user)) {
      throw new ForbiddenException(
        user.active ? 'Tu empresa está suspendida' : 'Tu usuario está desactivado',
      );
    }
    return { accessToken: this.jwtService.sign({ sub: user.id }), user: toProfile(user) };
  }
}
