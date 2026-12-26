import { DataSourceOptions } from 'typeorm';
import { User } from '../users/user.entity';
import { Category } from '../categories/category.entity';
import { Income } from '../incomes/income.entity';
import { Expense } from '../expenses/expense.entity';
import { InitialSchema1766620800000 } from './migrations/1766620800000-InitialSchema';

type Env = Record<string, string | undefined>;

/** Opciones compartidas entre la app Nest y el CLI de TypeORM (migraciones). */
export function buildDataSourceOptions(env: Env): DataSourceOptions {
  return {
    type: 'postgres',
    host: env.DB_HOST,
    port: Number(env.DB_PORT ?? 5432),
    username: env.DB_USER,
    password: env.DB_PASSWORD,
    database: env.DB_NAME,
    entities: [User, Category, Income, Expense],
    migrations: [InitialSchema1766620800000],
    // Nunca sincronizar el esquema automáticamente: los cambios van por migraciones.
    synchronize: false,
    migrationsRun: true,
    logging: env.NODE_ENV === 'development' ? ['error', 'warn'] : ['error'],
  };
}
