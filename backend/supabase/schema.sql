-- Mis Gastos: crea la base completa en un proyecto NUEVO de Supabase (SQL Editor > New query > Run).
-- Equivale a las migraciones de backend/src/database/migrations y las deja marcadas como aplicadas,
-- así la API no intenta repetirlas al arrancar. Si algo falla, no se crea nada (una sola transacción).
-- El super administrador no va aquí: lo crea la API al arrancar, con las variables SUPER_ADMIN_*.

BEGIN;

CREATE TYPE "category_kind" AS ENUM ('essential', 'discretionary');
CREATE TYPE "user_role" AS ENUM ('super_admin', 'manager', 'employee');

CREATE TABLE "companies" (
  "id" uuid NOT NULL DEFAULT gen_random_uuid(),
  "name" varchar(100) NOT NULL,
  "currency" char(3) NOT NULL DEFAULT 'USD',
  "active" boolean NOT NULL DEFAULT true,
  "created_at" timestamptz NOT NULL DEFAULT now(),
  "updated_at" timestamptz NOT NULL DEFAULT now(),
  CONSTRAINT "PK_companies" PRIMARY KEY ("id")
);
CREATE UNIQUE INDEX "IDX_companies_name" ON "companies" (LOWER("name"));

CREATE TABLE "users" (
  "id" uuid NOT NULL DEFAULT gen_random_uuid(),
  "email" varchar(160) NOT NULL,
  "name" varchar(100) NOT NULL,
  "password_hash" varchar(255) NOT NULL,
  "created_at" timestamptz NOT NULL DEFAULT now(),
  "updated_at" timestamptz NOT NULL DEFAULT now(),
  "role" "user_role" NOT NULL,
  "company_id" uuid, -- vacío solo para el super administrador
  "active" boolean NOT NULL DEFAULT true,
  CONSTRAINT "PK_users" PRIMARY KEY ("id"),
  CONSTRAINT "UQ_users_email" UNIQUE ("email"),
  CONSTRAINT "FK_users_company" FOREIGN KEY ("company_id") REFERENCES "companies"("id") ON DELETE RESTRICT,
  CONSTRAINT "CHK_users_role_company" CHECK (("role" = 'super_admin') = ("company_id" IS NULL))
);
CREATE INDEX "IDX_users_company" ON "users" ("company_id");

CREATE TABLE "categories" (
  "id" uuid NOT NULL DEFAULT gen_random_uuid(),
  "name" varchar(60) NOT NULL,
  "icon" varchar(16) NOT NULL DEFAULT '💸',
  "color" varchar(9) NOT NULL DEFAULT '#6366f1',
  "kind" "category_kind" NOT NULL DEFAULT 'essential',
  "created_at" timestamptz NOT NULL DEFAULT now(),
  "company_id" uuid NOT NULL,
  CONSTRAINT "PK_categories" PRIMARY KEY ("id"),
  CONSTRAINT "FK_categories_company" FOREIGN KEY ("company_id") REFERENCES "companies"("id") ON DELETE RESTRICT
);
CREATE UNIQUE INDEX "IDX_categories_company_name" ON "categories" ("company_id", "name");

CREATE TABLE "incomes" (
  "id" uuid NOT NULL DEFAULT gen_random_uuid(),
  "amount" numeric(12,2) NOT NULL CHECK ("amount" > 0),
  "description" varchar(120) NOT NULL,
  "date" date NOT NULL,
  "user_id" uuid NOT NULL, -- quién lo registró
  "created_at" timestamptz NOT NULL DEFAULT now(),
  "updated_at" timestamptz NOT NULL DEFAULT now(),
  "company_id" uuid NOT NULL,
  CONSTRAINT "PK_incomes" PRIMARY KEY ("id"),
  CONSTRAINT "FK_incomes_user" FOREIGN KEY ("user_id") REFERENCES "users"("id") ON DELETE RESTRICT,
  CONSTRAINT "FK_incomes_company" FOREIGN KEY ("company_id") REFERENCES "companies"("id") ON DELETE RESTRICT
);
CREATE INDEX "IDX_incomes_user_date" ON "incomes" ("user_id", "date");
CREATE INDEX "IDX_incomes_company_date" ON "incomes" ("company_id", "date");

CREATE TABLE "expenses" (
  "id" uuid NOT NULL DEFAULT gen_random_uuid(),
  "amount" numeric(12,2) NOT NULL CHECK ("amount" > 0),
  "description" varchar(120) NOT NULL,
  "note" varchar(500),
  "date" date NOT NULL,
  "category_id" uuid NOT NULL,
  "user_id" uuid NOT NULL, -- quién lo registró
  "created_at" timestamptz NOT NULL DEFAULT now(),
  "updated_at" timestamptz NOT NULL DEFAULT now(),
  "company_id" uuid NOT NULL,
  CONSTRAINT "PK_expenses" PRIMARY KEY ("id"),
  CONSTRAINT "FK_expenses_category" FOREIGN KEY ("category_id") REFERENCES "categories"("id") ON DELETE RESTRICT,
  CONSTRAINT "FK_expenses_user" FOREIGN KEY ("user_id") REFERENCES "users"("id") ON DELETE RESTRICT,
  CONSTRAINT "FK_expenses_company" FOREIGN KEY ("company_id") REFERENCES "companies"("id") ON DELETE RESTRICT
);
CREATE INDEX "IDX_expenses_user_date" ON "expenses" ("user_id", "date");
CREATE INDEX "IDX_expenses_company_date" ON "expenses" ("company_id", "date");
CREATE INDEX "IDX_expenses_category" ON "expenses" ("category_id");

-- Plan de gastos: límite por categoría (% del ingreso o monto fijo por quincena)
CREATE TYPE "budget_limit_type" AS ENUM ('percent', 'amount');
CREATE TABLE "budgets" (
  "category_id" uuid NOT NULL,
  "company_id" uuid NOT NULL,
  "type" "budget_limit_type" NOT NULL,
  "value" numeric(12,2) NOT NULL,
  "created_at" timestamptz NOT NULL DEFAULT now(),
  "updated_at" timestamptz NOT NULL DEFAULT now(),
  CONSTRAINT "PK_budgets" PRIMARY KEY ("category_id"),
  CONSTRAINT "CHK_budgets_value" CHECK ("value" > 0 AND ("type" = 'amount' OR "value" <= 100)),
  CONSTRAINT "FK_budgets_category" FOREIGN KEY ("category_id") REFERENCES "categories"("id") ON DELETE CASCADE,
  CONSTRAINT "FK_budgets_company" FOREIGN KEY ("company_id") REFERENCES "companies"("id") ON DELETE RESTRICT
);
CREATE INDEX "IDX_budgets_company" ON "budgets" ("company_id");

-- Control de migraciones de TypeORM
CREATE TABLE "migrations" (
  "id" SERIAL NOT NULL PRIMARY KEY,
  "timestamp" bigint NOT NULL,
  "name" varchar NOT NULL
);
INSERT INTO "migrations" ("timestamp", "name") VALUES
  (1766620800000, 'InitialSchema1766620800000'),
  (1766793600000, 'MultiCompany1766793600000'),
  (1798588800000, 'SavingsCategory1798588800000'),
  (1798632000000, 'Budgets1798632000000');

-- Empresa de Pruebas con sus categorías por defecto
WITH company AS (
  INSERT INTO "companies" ("name", "currency") VALUES ('Empresa de Pruebas', 'USD') RETURNING "id"
)
INSERT INTO "categories" ("name", "icon", "color", "kind", "company_id")
SELECT c."name", c."icon", c."color", c."kind"::"category_kind", company."id"
FROM company, (VALUES
  ('Comida', '🛒', '#22c55e', 'essential'),
  ('Vivienda', '🏠', '#3b82f6', 'essential'),
  ('Servicios', '💡', '#eab308', 'essential'),
  ('Transporte', '🚌', '#06b6d4', 'essential'),
  ('Salud', '💊', '#ef4444', 'essential'),
  ('Educación', '📚', '#8b5cf6', 'essential'),
  ('Deudas', '💳', '#64748b', 'essential'),
  ('Ahorro', '🐷', '#10b981', 'essential'),
  ('Restaurantes', '🍔', '#f97316', 'discretionary'),
  ('Ocio', '🎮', '#ec4899', 'discretionary'),
  ('Compras', '🛍️', '#d946ef', 'discretionary'),
  ('Suscripciones', '📺', '#a855f7', 'discretionary'),
  ('Café y snacks', '☕', '#a16207', 'discretionary'),
  ('Otros', '💸', '#94a3b8', 'discretionary')
) AS c ("name", "icon", "color", "kind");

-- Seguridad: Supabase publica el esquema public por su API REST. Esta app solo entra por su propia API
-- (NestJS, con el usuario postgres), así que se cierra ese acceso: RLS sin políticas y sin permisos.
ALTER TABLE "companies" ENABLE ROW LEVEL SECURITY;
ALTER TABLE "users" ENABLE ROW LEVEL SECURITY;
ALTER TABLE "categories" ENABLE ROW LEVEL SECURITY;
ALTER TABLE "incomes" ENABLE ROW LEVEL SECURITY;
ALTER TABLE "expenses" ENABLE ROW LEVEL SECURITY;
ALTER TABLE "budgets" ENABLE ROW LEVEL SECURITY;
ALTER TABLE "migrations" ENABLE ROW LEVEL SECURITY;
REVOKE ALL ON ALL TABLES IN SCHEMA public FROM anon, authenticated;
REVOKE ALL ON ALL SEQUENCES IN SCHEMA public FROM anon, authenticated;
-- También para las tablas que creen las próximas migraciones
ALTER DEFAULT PRIVILEGES IN SCHEMA public REVOKE ALL ON TABLES FROM anon, authenticated;
ALTER DEFAULT PRIVILEGES IN SCHEMA public REVOKE ALL ON SEQUENCES FROM anon, authenticated;

COMMIT;
