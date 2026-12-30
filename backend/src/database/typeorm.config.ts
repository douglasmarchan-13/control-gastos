import { readFileSync } from 'node:fs';
import { DataSourceOptions } from 'typeorm';
import { User } from '../users/user.entity';
import { Category } from '../categories/category.entity';
import { Income } from '../incomes/income.entity';
import { Expense } from '../expenses/expense.entity';
import { Budget } from '../budgets/budget.entity';
import { Company } from '../companies/company.entity';
import { InitialSchema1766620800000 } from './migrations/1766620800000-InitialSchema';
import { MultiCompany1766793600000 } from './migrations/1766793600000-MultiCompany';
import { SavingsCategory1798588800000 } from './migrations/1798588800000-SavingsCategory';
import { Budgets1798632000000 } from './migrations/1798632000000-Budgets';

type Env = Record<string, string | undefined>;

/**
 * DB_SSL=true cifra la conexión (Supabase y otros servicios en la nube). Con DB_SSL_CA (ruta al
 * certificado .crt del proveedor) además se verifica la identidad del servidor.
 */
function sslOptions(env: Env) {
  if (env.DB_SSL !== 'true') return false;
  return env.DB_SSL_CA
    ? { ca: readFileSync(env.DB_SSL_CA, 'utf8'), rejectUnauthorized: true }
    : { rejectUnauthorized: false };
}

/** Opciones compartidas entre la app Nest y el CLI de TypeORM (migraciones). */
export function buildDataSourceOptions(env: Env): DataSourceOptions {
  return {
    type: 'postgres',
    host: env.DB_HOST,
    port: Number(env.DB_PORT ?? 5432),
    username: env.DB_USER,
    password: env.DB_PASSWORD,
    database: env.DB_NAME,
    ssl: sslOptions(env),
    entities: [Company, User, Category, Income, Expense, Budget],
    migrations: [
      InitialSchema1766620800000,
      MultiCompany1766793600000,
      SavingsCategory1798588800000,
      Budgets1798632000000,
    ],
    // Nunca sincronizar el esquema automáticamente: los cambios van por migraciones.
    synchronize: false,
    migrationsRun: true,
    logging: env.NODE_ENV === 'development' ? ['error', 'warn'] : ['error'],
  };
}
