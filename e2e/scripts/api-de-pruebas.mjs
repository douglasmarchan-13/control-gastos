// Levanta la API de las pruebas E2E (solo ambiente local). La lanza Playwright desde `webServer`.
//
// - Usa una base de datos aparte (control_gastos_e2e por omisión): las cuentas desechables de las
//   pruebas no se mezclan con tus datos. Si no existe, la crea; las migraciones corren solas al arrancar.
// - Sube los límites de peticiones por minuto (THROTTLE_LIMIT / THROTTLE_AUTH_LIMIT): la suite hace
//   cientos de peticiones por minuto desde la misma IP y con los de producción (120 y 10) recibiría 429.
// - Compila el backend en backend/dist-e2e/ (no en backend/dist) para no pisar a `npm run dev`.
//
// Variables que recibe de playwright.config.ts: E2E_API_PORT, E2E_WEB_ORIGIN y, opcional, E2E_DB_NAME.
import { spawn, spawnSync } from 'node:child_process';
import { existsSync, readFileSync } from 'node:fs';
import { createRequire } from 'node:module';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import dotenv from 'dotenv';

const raizE2e = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const backend = path.resolve(raizE2e, '..', 'backend');
// Dentro de backend/: así los require resuelven a backend/node_modules y a la raíz, nunca a e2e/node_modules
// (allí hay otra copia de class-transformer y Nest no vería los @Transform / @Type de los DTO)
const salida = path.join(backend, 'dist-e2e');
const requireBackend = createRequire(path.join(backend, 'package.json'));

const archivoEnv = path.join(backend, '.env');
if (!existsSync(archivoEnv)) {
  console.error('Falta backend/.env (cópialo de backend/.env.example): la API de pruebas usa sus credenciales de PostgreSQL.');
  process.exit(1);
}
const env = { ...dotenv.parse(readFileSync(archivoEnv)), ...process.env };
// Las pruebas crean una base y cientos de cuentas: nunca en un servidor remoto (p. ej. Supabase)
if (!['localhost', '127.0.0.1', '::1'].includes(env.DB_HOST)) {
  console.error(`Las pruebas locales solo usan un PostgreSQL local y DB_HOST es "${env.DB_HOST}". Corre la suite con las variables DB_* de tu PostgreSQL local.`);
  process.exit(1);
}
const baseDeDatos = env.E2E_DB_NAME || 'control_gastos_e2e';
if (!/^[a-z0-9_]+$/i.test(baseDeDatos)) {
  console.error(`E2E_DB_NAME inválido: "${baseDeDatos}"`);
  process.exit(1);
}

// 1. Base de datos propia de las pruebas
const { Client } = requireBackend('pg');
const cliente = new Client({
  host: env.DB_HOST,
  port: Number(env.DB_PORT ?? 5432),
  user: env.DB_USER,
  password: env.DB_PASSWORD,
  database: 'postgres',
});
try {
  await cliente.connect();
  const { rowCount } = await cliente.query('SELECT 1 FROM pg_database WHERE datname = $1', [baseDeDatos]);
  if (!rowCount) {
    await cliente.query(`CREATE DATABASE "${baseDeDatos}"`);
    console.log(`[api-de-pruebas] Base de datos ${baseDeDatos} creada`);
  }
} catch (error) {
  console.error(`[api-de-pruebas] No se pudo preparar la BD ${baseDeDatos}. ¿Está arriba PostgreSQL? (npm run db:up)\n`, error);
  process.exit(1);
} finally {
  await cliente.end().catch(() => {});
}

// 2. Compilar el backend aparte
const tsc = requireBackend.resolve('typescript/bin/tsc');
const compilacion = spawnSync(
  process.execPath,
  [tsc, '-p', 'tsconfig.build.json', '--outDir', salida, '--incremental', 'false', '--sourceMap', 'false'],
  { cwd: backend, stdio: 'inherit' },
);
if (compilacion.status !== 0) process.exit(compilacion.status ?? 1);

// 3. Arrancar (cwd = backend/ para que ConfigModule lea backend/.env; process.env le gana al .env)
const api = spawn(process.execPath, [path.join(salida, 'main.js')], {
  cwd: backend,
  stdio: 'inherit',
  env: {
    ...process.env,
    NODE_ENV: 'test',
    PORT: env.E2E_API_PORT || '3334',
    CORS_ORIGIN: env.E2E_WEB_ORIGIN || 'http://localhost:5181',
    DB_NAME: baseDeDatos,
    DB_SSL: 'false',
    THROTTLE_LIMIT: '1000000',
    THROTTLE_AUTH_LIMIT: '1000000',
  },
});
const detener = () => api.kill();
process.on('SIGINT', detener);
process.on('SIGTERM', detener);
process.on('exit', detener);
api.on('exit', (codigo) => process.exit(codigo ?? 0));
