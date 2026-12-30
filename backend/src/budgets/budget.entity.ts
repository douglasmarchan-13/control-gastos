import { Column, CreateDateColumn, Entity, Index, JoinColumn, OneToOne, PrimaryColumn, UpdateDateColumn } from 'typeorm';
import { Category } from '../categories/category.entity';
import { decimalTransformer } from '../common/transformers/decimal.transformer';

/** percent: % de los ingresos del periodo. amount: monto fijo por quincena. */
export enum LimitType {
  Percent = 'percent',
  Amount = 'amount',
}

/** Límite máximo de gasto de una categoría (a lo sumo uno por categoría). */
@Entity('budgets')
export class Budget {
  @PrimaryColumn({ name: 'category_id', type: 'uuid' })
  categoryId: string;

  @OneToOne(() => Category, { onDelete: 'CASCADE' })
  @JoinColumn({ name: 'category_id' })
  category: Category;

  @Index()
  @Column({ name: 'company_id', type: 'uuid' })
  companyId: string;

  @Column({ type: 'enum', enum: LimitType, enumName: 'budget_limit_type' })
  type: LimitType;

  @Column({ type: 'numeric', precision: 12, scale: 2, transformer: decimalTransformer })
  value: number;

  @CreateDateColumn({ name: 'created_at', type: 'timestamptz' })
  createdAt: Date;

  @UpdateDateColumn({ name: 'updated_at', type: 'timestamptz' })
  updatedAt: Date;
}
