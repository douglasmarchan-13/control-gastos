import { ForbiddenException, Injectable, NotFoundException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { Company } from '../companies/company.entity';
import { UpdateProfileDto } from './dto/update-profile.dto';
import { UserRole } from './user-role.enum';
import { User } from './user.entity';

/** Perfil que recibe la app: la moneda es la de la empresa. */
export const toProfile = (user: User) => ({
  id: user.id,
  name: user.name,
  email: user.email,
  role: user.role,
  currency: user.company?.currency ?? null,
  company: user.company ? { id: user.company.id, name: user.company.name } : null,
});

/** Puede usar la app: usuario activo y, si pertenece a una empresa, que no esté suspendida. */
export const canAccess = (user: User) => user.active && (user.company?.active ?? true);

@Injectable()
export class UsersService {
  constructor(
    @InjectRepository(User) private readonly users: Repository<User>,
    @InjectRepository(Company) private readonly companies: Repository<Company>,
  ) {}

  findByEmailWithPassword(email: string) {
    return this.users
      .createQueryBuilder('user')
      .addSelect('user.passwordHash')
      .leftJoinAndSelect('user.company', 'company')
      .where('user.email = :email', { email: email.toLowerCase() })
      .getOne();
  }

  existsByEmail(email: string) {
    return this.users.exists({ where: { email: email.toLowerCase() } });
  }

  findWithCompany(id: string) {
    return this.users.findOne({ where: { id }, relations: { company: true } });
  }

  async getProfile(id: string) {
    const user = await this.findWithCompany(id);
    if (!user) throw new NotFoundException('Usuario no encontrado');
    return toProfile(user);
  }

  async updateProfile(id: string, dto: UpdateProfileDto) {
    const user = await this.findWithCompany(id);
    if (!user) throw new NotFoundException('Usuario no encontrado');
    if (dto.currency !== undefined && user.role !== UserRole.Manager) {
      throw new ForbiddenException('Solo el gerente puede cambiar la moneda de la empresa');
    }
    // Solo lo que viene en la petición: el DTO trae como `undefined` los campos que no se mandaron.
    if (dto.name !== undefined) await this.users.update(id, { name: dto.name });
    if (dto.currency !== undefined && user.companyId) {
      await this.companies.update(user.companyId, { currency: dto.currency });
    }
    return this.getProfile(id);
  }
}
