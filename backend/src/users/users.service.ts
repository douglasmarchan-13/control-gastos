import { Injectable, NotFoundException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { User } from './user.entity';

@Injectable()
export class UsersService {
  constructor(@InjectRepository(User) private readonly users: Repository<User>) {}

  findByEmailWithPassword(email: string) {
    return this.users
      .createQueryBuilder('user')
      .addSelect('user.passwordHash')
      .where('user.email = :email', { email: email.toLowerCase() })
      .getOne();
  }

  existsByEmail(email: string) {
    return this.users.exists({ where: { email: email.toLowerCase() } });
  }

  async findById(id: string) {
    const user = await this.users.findOne({ where: { id } });
    if (!user) throw new NotFoundException('Usuario no encontrado');
    return user;
  }

  async update(id: string, data: Partial<Pick<User, 'name' | 'currency'>>) {
    const user = await this.findById(id);
    // Solo lo que viene en la petición: el DTO trae como `undefined` los campos que no se mandaron
    // (target ES2022 declara los campos de clase) y Object.assign borraría el nombre de la respuesta.
    if (data.name !== undefined) user.name = data.name;
    if (data.currency !== undefined) user.currency = data.currency;
    return this.users.save(user);
  }
}
