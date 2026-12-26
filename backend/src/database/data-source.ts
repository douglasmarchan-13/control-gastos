import 'reflect-metadata';
import { DataSource } from 'typeorm';
import { buildDataSourceOptions } from './typeorm.config';

// Carga .env cuando se usa el CLI de TypeORM (Node >= 20.12).
try {
  process.loadEnvFile?.('.env');
} catch {
  /* sin .env: se usan las variables del entorno */
}

export default new DataSource(buildDataSourceOptions(process.env));
