# 💸 Mis Gastos — Control de gastos por quincena

Aplicación **mobile-first** para registrar ingresos y gastos del día a día y analizar cada
quincena: mayores gastos, distribución 50/30/20, proyección al cierre y recomendaciones de
dónde puedes mejorar. **Multiempresa**: un super administrador crea las empresas y sus usuarios, y cada
empresa ve solo sus datos.

Monorepo con npm workspaces:

| Carpeta     | Stack                                                                         |
| ----------- | ----------------------------------------------------------------------------- |
| `backend/`  | NestJS 12 · TypeORM · PostgreSQL 17 · JWT · class-validator · Swagger · Jest   |
| `frontend/` | React 19 · Vite · TypeScript · React Router · TanStack Query · CSS sin framework |

## Requisitos

- Node.js ≥ 20.12
- Docker (para PostgreSQL)

## Puesta en marcha

```bash
npm install                     # instala backend y frontend
cp backend/.env.example backend/.env   # y cambia JWT_SECRET y SUPER_ADMIN_PASSWORD
npm run db:up                   # PostgreSQL en el puerto 5434
npm run dev                     # API (3333) + web (5180)
```

- Web: http://localhost:5180
- API: http://localhost:3333/api — documentación Swagger en http://localhost:3333/api/docs

Las migraciones se ejecutan solas al arrancar la API (`migrationsRun: true`).

### Usarla desde el teléfono

Con el PC y el teléfono en la misma red Wi-Fi, abre `http://<IP-de-tu-PC>:5180` en el
teléfono (Vite escucha en todas las interfaces y redirige `/api` al backend). Desde el menú
del navegador elige **"Agregar a pantalla de inicio"** para usarla como app.

## Empresas y roles

| Rol | Qué puede hacer |
| --- | --- |
| **Super administrador** | Crea, edita y suspende empresas; crea usuarios, les cambia el rol o la contraseña y los desactiva (`/admin`). No ve movimientos de ninguna empresa |
| **Gerente** (`manager`) | Registra ingresos y gastos, ve todo lo de su empresa (y quién registró cada gasto), el análisis, las categorías y la moneda |
| **Registrador** (`employee`) | Solo registra gastos, y ve, corrige y elimina únicamente los suyos. Sin ingresos, reportes ni gastos de otros |

- No hay registro público: las cuentas las crea el super administrador.
- El super administrador se crea al arrancar la API con `SUPER_ADMIN_EMAIL` y `SUPER_ADMIN_PASSWORD`
  (`backend/.env`), solo si todavía no existe ninguno.
- La **Empresa de Pruebas** la crea la migración `MultiCompany`: ahí quedan los datos anteriores a la
  versión multiempresa, y los usuarios que ya existían pasan a ser gerentes.
- Suspender una empresa o desactivar a un usuario corta su acceso de inmediato y conserva sus datos.

## Usar Supabase como base de datos

1. En un proyecto nuevo de Supabase, ejecuta `backend/supabase/schema.sql` en el **SQL Editor**.
2. En **Connect > Session pooler** copia los datos a `backend/.env` (`DB_HOST`, `DB_PORT=5432`,
   `DB_USER=postgres.<ref>`, `DB_PASSWORD`, `DB_NAME=postgres`) y agrega `DB_SSL=true`.
3. Arranca la API: crea el super administrador y aplica las migraciones que falten.

El frontend no se conecta a Supabase: solo habla con la API. Las tablas quedan cerradas para la API REST
de Supabase (RLS sin políticas); una migración que cree tablas nuevas debe activarles RLS.

## Scripts

| Comando                              | Qué hace                                  |
| ------------------------------------ | ----------------------------------------- |
| `npm run dev`                        | Levanta API y web en modo desarrollo      |
| `npm run build`                      | Compila ambos proyectos                   |
| `npm test`                           | Tests unitarios del backend               |
| `npm run test:e2e`                   | Pruebas E2E de pantalla y API (ver `e2e/README.md`) |
| `npm run lint`                       | Chequeo de tipos de ambos proyectos       |
| `npm run db:up` / `db:down`          | Inicia / detiene PostgreSQL               |
| `npm run migration:generate -w backend -- src/database/migrations/Nombre` | Genera una migración a partir de cambios en entidades |

## Pruebas automatizadas

En `e2e/`: Playwright + Gherkin en español + Page Object Model, de dos tipos: **pantalla** (escritorio y celular) y **backend por API**. Cada escenario usa su propia cuenta desechable, y en local Playwright levanta una API (:3334, BD `control_gastos_e2e`) y un frontend (:5181) solo para las pruebas, sin tocar tus datos.

```bash
cd e2e && npm install && npx playwright install chromium   # primera vez
npm test               # todo (api + escritorio + celular)
npm run test:allure    # con reporte Allure y evidencia completa
```

Detalles en [e2e/README.md](e2e/README.md) y cobertura en [e2e/PLAN_DE_PRUEBAS.md](e2e/PLAN_DE_PRUEBAS.md).

## Funcionalidades

- **Registro rápido**: botón `+` siempre visible → monto con teclado numérico, categoría con
  un toque, fecha *Hoy / Ayer / otra*. La descripción es opcional.
- **Inicio**: disponible de la quincena, % gastado del ingreso, días restantes y cuánto puedes
  gastar por día, alerta principal, mayores categorías y últimos movimientos.
- **Filtro de fechas** en Inicio, Movimientos y Análisis: por quincena o por mes (con flechas, sin pasar
  del actual) o por periodo desde - hasta (máximo 366 días). Cambia todos los datos y gráficas.
- **Movimientos**: gastos e ingresos agrupados por día, filtro por categoría, toca para editar o eliminar.
- **Análisis de la quincena, el mes o el periodo elegido**:
  - Tus 5 mayores gastos y ranking de categorías con variación vs. el periodo anterior.
  - Regla 50/30/20 (esenciales / no esenciales / ahorro).
  - Gasto por día con línea de límite diario (por semana o por mes si el periodo es largo), gastos
    hormiga y tendencia de los últimos 6 periodos.
  - **"Dónde puedes mejorar"**: recomendaciones con ahorro estimado (déficit, proyección,
    ahorro bajo, exceso de no esenciales, categorías que crecieron, gastos hormiga, día de la
    semana con más antojos, gastos puntuales grandes…).
- **Plan de gastos** (pestaña de Análisis): máximo por categoría como % del ingreso o como monto fijo por
  quincena, con una barra por categoría que indica si vas bien, estás cerca del máximo (desde el 80 %) o te
  pasaste. En un mes el monto fijo cuenta dos quincenas y en un periodo libre, su parte proporcional. El
  Inicio muestra las categorías que necesitan atención.
- **Ajustes**: moneda y categorías propias (icono, color y tipo esencial / no esencial).
- Modo oscuro automático, áreas táctiles ≥ 44 px, safe areas de iOS, PWA instalable.

## Arquitectura del backend

```
backend/src
├── auth/          login, estrategia JWT
├── admin/         empresas y usuarios (solo super administrador)
├── companies/     entidad de la empresa
├── users/         perfil (GET/PATCH /me) y roles
├── categories/    CRUD; se crean 14 categorías por defecto en cada empresa nueva
├── incomes/       CRUD con filtro por rango de fechas
├── expenses/      CRUD con filtro por rango y categoría
├── reports/       análisis por quincena, mes o rango e historial
│   ├── period-report.ts      cálculo del reporte (función pura)
│   └── insights.ts           reglas de recomendaciones (funciones puras, testeadas)
├── budgets/       plan de gastos: máximo por categoría y su avance
├── common/        guards globales de JWT y de roles, @Public(), @Roles(), @CurrentUser(), @CurrentMember(), utilidades de fechas
├── database/      configuración TypeORM y migraciones
└── config/        validación de variables de entorno al arrancar
```

Decisiones:

- **Todas las rutas protegidas por defecto** (guard global); las públicas se marcan con `@Public()`.
- **Aislamiento por empresa**: cada consulta filtra por `companyId`; lo de otra empresa da 404. Al
  registrador se le filtra además por `userId`.
- **Rol, empresa y estado se leen de la BD en cada petición**, no del token: los cambios son inmediatos.
- **Validación estricta**: `whitelist` + `forbidNonWhitelisted`, mensajes en español.
- **Montos** en `NUMERIC(12,2)` (sin errores de coma flotante en la BD) y **fechas** como
  `DATE` (`YYYY-MM-DD`) para evitar desfases de zona horaria. El cliente envía su fecha local
  (`today`) para calcular la quincena en curso.
- **Sin `synchronize`**: el esquema cambia solo mediante migraciones versionadas.
- Seguridad: bcrypt, helmet, CORS configurable y rate limiting (más estricto en `/auth`).

### Endpoints principales

| Método | Ruta                                   | Descripción                       |
| ------ | -------------------------------------- | --------------------------------- |
| POST   | `/api/auth/login`                      | Devuelve `accessToken` y usuario  |
| GET/POST/PATCH | `/api/admin/companies`         | Empresas (super administrador)    |
| GET/POST | `/api/admin/companies/:id/users`     | Usuarios de una empresa (super administrador) |
| PATCH  | `/api/admin/users/:id`                 | Rol, estado, nombre o contraseña (super administrador) |
| GET/PATCH | `/api/me`                           | Perfil y moneda de la empresa     |
| CRUD   | `/api/categories`                      | Categorías                        |
| CRUD   | `/api/incomes?from=&to=`               | Ingresos                          |
| CRUD   | `/api/expenses?from=&to=&categoryId=`  | Gastos                            |
| GET    | `/api/reports/fortnight?date=&today=`  | Análisis completo de la quincena  |
| GET    | `/api/reports/period?type=&date=&from=&to=&today=` | Lo mismo por `type`: `fortnight` o `month` (con `date`) o `range` (con `from` y `to`) |
| GET    | `/api/reports/history?type=&date=&from=&to=&count=6` | Totales de los últimos periodos |
| GET    | `/api/budgets?type=&date=&from=&to=`   | Plan de gastos: límite, gastado y estado por categoría |
| PUT/DELETE | `/api/budgets/:categoryId`         | Fija (`{type: percent o amount, value}`) o quita el límite |
| GET    | `/api/health`                          | Estado de la API y la BD          |

## Cómo se definen las quincenas

- 1ª quincena: del 1 al 15 de cada mes.
- 2ª quincena: del 16 al último día del mes.

En la proyección del cierre, los gastos grandes y puntuales (≥ 15 % del ingreso, como el
alquiler) se suman una sola vez y solo el gasto variable se proyecta a los días restantes.
#   c o n t r o l - g a s t o s  
 