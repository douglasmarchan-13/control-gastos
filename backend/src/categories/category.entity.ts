import {
  Column,
  CreateDateColumn,
  Entity,
  Index,
  JoinColumn,
  ManyToOne,
  PrimaryGeneratedColumn,
} from 'typeorm';
import { Company } from '../companies/company.entity';

/**
 * essential: gastos necesarios (vivienda, comida, servicios, transporte...).
 * discretionary: gastos prescindibles o de estilo de vida (ocio, restaurantes, compras...).
 * Se usa para el análisis 50/30/20.
 */
export enum CategoryKind {
  Essential = 'essential',
  Discretionary = 'discretionary',
}

@Entity('categories')
@Index(['companyId', 'name'], { unique: true })
export class Category {
  @PrimaryGeneratedColumn('uuid')
  id: string;

  @Column({ type: 'varchar', length: 60 })
  name: string;

  @Column({ type: 'varchar', length: 16, default: '💸' })
  icon: string;

  @Column({ type: 'varchar', length: 9, default: '#6366f1' })
  color: string;

  @Column({ type: 'enum', enum: CategoryKind, enumName: 'category_kind', default: CategoryKind.Essential })
  kind: CategoryKind;

  @Column({ name: 'company_id', type: 'uuid' })
  companyId: string;

  @ManyToOne(() => Company, { onDelete: 'RESTRICT' })
  @JoinColumn({ name: 'company_id' })
  company: Company;

  @CreateDateColumn({ name: 'created_at', type: 'timestamptz' })
  createdAt: Date;
}
