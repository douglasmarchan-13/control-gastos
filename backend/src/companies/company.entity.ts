import { Column, CreateDateColumn, Entity, OneToMany, PrimaryGeneratedColumn, UpdateDateColumn } from 'typeorm';
import { User } from '../users/user.entity';

/** Empresa (tenant): dueña de sus usuarios, categorías, ingresos y gastos. */
@Entity('companies')
export class Company {
  @PrimaryGeneratedColumn('uuid')
  id: string;

  /** Único sin distinguir mayúsculas (índice IDX_companies_name sobre LOWER(name)). */
  @Column({ type: 'varchar', length: 100 })
  name: string;

  /** Moneda de todos los montos de la empresa (ISO 4217). */
  @Column({ type: 'char', length: 3, default: 'USD' })
  currency: string;

  /** Una empresa suspendida conserva sus datos, pero nadie de ella puede entrar. */
  @Column({ type: 'boolean', default: true })
  active: boolean;

  @OneToMany(() => User, (user) => user.company)
  users: User[];

  @CreateDateColumn({ name: 'created_at', type: 'timestamptz' })
  createdAt: Date;

  @UpdateDateColumn({ name: 'updated_at', type: 'timestamptz' })
  updatedAt: Date;
}
