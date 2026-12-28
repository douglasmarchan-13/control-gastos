import { ConflictException, Injectable, Logger, NotFoundException, OnApplicationBootstrap } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { InjectRepository } from '@nestjs/typeorm';
import * as bcrypt from 'bcryptjs';
import { Not, Repository } from 'typeorm';
import { Category } from '../categories/category.entity';
import { buildDefaultCategories } from '../categories/default-categories';
import { Company } from '../companies/company.entity';
import { UserRole } from '../users/user-role.enum';
import { User } from '../users/user.entity';
import { UsersService } from '../users/users.service';
import { CreateCompanyDto, UpdateCompanyDto } from './dto/company.dto';
import { CreateUserDto, UpdateUserDto } from './dto/user.dto';

const SALT_ROUNDS = 10;

const toCompanyView = ({ id, name, currency, active, createdAt }: Company, userCount: number) => ({
  id,
  name,
  currency,
  active,
  createdAt,
  userCount,
});

const toUserView = ({ id, name, email, role, active, companyId, createdAt }: User) => ({
  id,
  name,
  email,
  role,
  active,
  companyId,
  createdAt,
});

/** Empresas y usuarios, para el super administrador. No expone movimientos de ninguna empresa. */
@Injectable()
export class AdminService implements OnApplicationBootstrap {
  private readonly logger = new Logger(AdminService.name);

  constructor(
    @InjectRepository(Company) private readonly companies: Repository<Company>,
    @InjectRepository(User) private readonly users: Repository<User>,
    private readonly usersService: UsersService,
    private readonly config: ConfigService,
  ) {}

  /** Crea el super administrador de SUPER_ADMIN_EMAIL / SUPER_ADMIN_PASSWORD si no existe ninguno. */
  async onApplicationBootstrap() {
    if (await this.users.exists({ where: { role: UserRole.SuperAdmin } })) return;
    const email = this.config.get<string>('SUPER_ADMIN_EMAIL')?.trim().toLowerCase();
    const password = this.config.get<string>('SUPER_ADMIN_PASSWORD');
    if (!email || !password) {
      this.logger.warn('No hay super administrador: define SUPER_ADMIN_EMAIL y SUPER_ADMIN_PASSWORD y reinicia');
      return;
    }
    if (password.length < 8 || password.length > 72) {
      this.logger.error('SUPER_ADMIN_PASSWORD debe tener entre 8 y 72 caracteres: no se creó la cuenta');
      return;
    }
    if (await this.usersService.existsByEmail(email)) {
      this.logger.error('SUPER_ADMIN_EMAIL ya es de un usuario de una empresa: usa otro correo');
      return;
    }
    await this.users.save(
      this.users.create({
        name: 'Super Administrador',
        email,
        passwordHash: await bcrypt.hash(password, SALT_ROUNDS),
        role: UserRole.SuperAdmin,
        companyId: null,
      }),
    );
    this.logger.log('Super administrador creado');
  }

  async listCompanies() {
    const [companies, counts] = await Promise.all([
      this.companies.find({ order: { name: 'ASC' } }),
      this.users
        .createQueryBuilder('u')
        .select('u.company_id', 'companyId')
        .addSelect('COUNT(*)::int', 'count')
        .where('u.company_id IS NOT NULL')
        .groupBy('u.company_id')
        .getRawMany<{ companyId: string; count: number }>(),
    ]);
    const byCompany = new Map(counts.map((c) => [c.companyId, c.count]));
    return companies.map((c) => toCompanyView(c, byCompany.get(c.id) ?? 0));
  }

  async createCompany(dto: CreateCompanyDto) {
    await this.ensureUniqueName(dto.name);
    // Empresa + categorías por defecto en una sola transacción.
    const company = await this.companies.manager.transaction(async (manager) => {
      const created = await manager.save(manager.create(Company, { ...dto }));
      await manager.save(
        Category,
        buildDefaultCategories().map((c) => manager.create(Category, { ...c, companyId: created.id })),
      );
      return created;
    });
    return toCompanyView(company, 0);
  }

  async updateCompany(id: string, dto: UpdateCompanyDto) {
    const company = await this.findCompany(id);
    if (dto.name !== undefined) {
      if (dto.name.toLowerCase() !== company.name.toLowerCase()) await this.ensureUniqueName(dto.name);
      company.name = dto.name;
    }
    if (dto.currency !== undefined) company.currency = dto.currency;
    if (dto.active !== undefined) company.active = dto.active;
    await this.companies.save(company);
    return toCompanyView(company, await this.users.count({ where: { companyId: id } }));
  }

  async listUsers(companyId: string) {
    await this.findCompany(companyId);
    const users = await this.users.find({ where: { companyId }, order: { name: 'ASC' } });
    return users.map(toUserView);
  }

  async createUser(companyId: string, { password, ...data }: CreateUserDto) {
    await this.findCompany(companyId);
    if (await this.usersService.existsByEmail(data.email)) {
      throw new ConflictException('Ya existe una cuenta con ese correo');
    }
    const user = await this.users.save(
      this.users.create({ ...data, companyId, passwordHash: await bcrypt.hash(password, SALT_ROUNDS) }),
    );
    return toUserView(user);
  }

  async updateUser(id: string, dto: UpdateUserDto) {
    // El super administrador no se edita desde aquí: así nadie se quita el acceso por error.
    const user = await this.users.findOne({ where: { id, role: Not(UserRole.SuperAdmin) } });
    if (!user) throw new NotFoundException('Usuario no encontrado');
    if (dto.name !== undefined) user.name = dto.name;
    if (dto.role !== undefined) user.role = dto.role;
    if (dto.active !== undefined) user.active = dto.active;
    if (dto.password !== undefined) user.passwordHash = await bcrypt.hash(dto.password, SALT_ROUNDS);
    await this.users.save(user);
    return toUserView(user);
  }

  private async findCompany(id: string) {
    const company = await this.companies.findOne({ where: { id } });
    if (!company) throw new NotFoundException('Empresa no encontrada');
    return company;
  }

  private async ensureUniqueName(name: string) {
    const exists = await this.companies
      .createQueryBuilder('c')
      .where('LOWER(c.name) = LOWER(:name)', { name })
      .getExists();
    if (exists) throw new ConflictException('Ya existe una empresa con ese nombre');
  }
}
