import { MigrationInterface, QueryRunner } from 'typeorm';
import { buildDefaultCategories } from '../../categories/default-categories';

const TEST_COMPANY = 'Empresa de Pruebas';

/**
 * Pasa de cuentas individuales a multiempresa:
 *  - Todo lo que ya existía queda en la "Empresa de Pruebas" y sus usuarios pasan a ser gerentes.
 *  - Categorías, ingresos y gastos pertenecen a la empresa; `user_id` en los movimientos queda como
 *    "quién lo registró".
 *  - La moneda deja de ser de la persona y pasa a la empresa (los montos son compartidos).
 */
export class MultiCompany1766793600000 implements MigrationInterface {
  name = 'MultiCompany1766793600000';

  public async up(q: QueryRunner): Promise<void> {
    await q.query(`
      CREATE TABLE "companies" (
        "id" uuid NOT NULL DEFAULT gen_random_uuid(),
        "name" varchar(100) NOT NULL,
        "currency" char(3) NOT NULL DEFAULT 'USD',
        "active" boolean NOT NULL DEFAULT true,
        "created_at" timestamptz NOT NULL DEFAULT now(),
        "updated_at" timestamptz NOT NULL DEFAULT now(),
        CONSTRAINT "PK_companies" PRIMARY KEY ("id")
      )`);
    await q.query(`CREATE UNIQUE INDEX "IDX_companies_name" ON "companies" (LOWER("name"))`);

    const [{ id: companyId }] = await q.query(
      `INSERT INTO "companies" ("name", "currency")
       VALUES ($1, COALESCE((SELECT "currency" FROM "users" ORDER BY "created_at", "id" LIMIT 1), 'USD'))
       RETURNING "id"`,
      [TEST_COMPANY],
    );

    // --- Usuarios: rol, empresa y estado ---
    await q.query(`CREATE TYPE "user_role" AS ENUM ('super_admin', 'manager', 'employee')`);
    await q.query(`
      ALTER TABLE "users"
        ADD "role" "user_role" NOT NULL DEFAULT 'manager',
        ADD "company_id" uuid,
        ADD "active" boolean NOT NULL DEFAULT true`);
    await q.query(`UPDATE "users" SET "company_id" = $1`, [companyId]);
    await q.query(`
      ALTER TABLE "users"
        ALTER COLUMN "role" DROP DEFAULT,
        DROP COLUMN "currency",
        ADD CONSTRAINT "FK_users_company" FOREIGN KEY ("company_id") REFERENCES "companies"("id") ON DELETE RESTRICT,
        ADD CONSTRAINT "CHK_users_role_company" CHECK (("role" = 'super_admin') = ("company_id" IS NULL))`);
    await q.query(`CREATE INDEX "IDX_users_company" ON "users" ("company_id")`);

    // --- Categorías: de la empresa. Si varias personas tenían la misma, se conserva la más antigua ---
    await q.query(`
      CREATE TEMP TABLE "category_merge" ON COMMIT DROP AS
      SELECT "id", FIRST_VALUE("id") OVER (PARTITION BY LOWER("name") ORDER BY "created_at", "id") AS "keep_id"
      FROM "categories"`);
    await q.query(`
      UPDATE "expenses" e SET "category_id" = m."keep_id"
      FROM "category_merge" m WHERE e."category_id" = m."id" AND m."id" <> m."keep_id"`);
    await q.query(`
      DELETE FROM "categories" c USING "category_merge" m WHERE c."id" = m."id" AND m."id" <> m."keep_id"`);
    await q.query(`ALTER TABLE "categories" ADD "company_id" uuid`);
    await q.query(`UPDATE "categories" SET "company_id" = $1`, [companyId]);
    await q.query(`DROP INDEX "IDX_categories_user_name"`);
    await q.query(`
      ALTER TABLE "categories"
        DROP COLUMN "user_id",
        ALTER COLUMN "company_id" SET NOT NULL,
        ADD CONSTRAINT "FK_categories_company" FOREIGN KEY ("company_id") REFERENCES "companies"("id") ON DELETE RESTRICT`);
    await q.query(`CREATE UNIQUE INDEX "IDX_categories_company_name" ON "categories" ("company_id", "name")`);

    // Instalación nueva: la empresa de pruebas también nace con sus categorías.
    const [{ count }] = await q.query(`SELECT COUNT(*)::int AS "count" FROM "categories"`);
    if (count === 0) {
      for (const c of buildDefaultCategories()) {
        await q.query(
          `INSERT INTO "categories" ("name", "icon", "color", "kind", "company_id") VALUES ($1, $2, $3, $4, $5)`,
          [c.name, c.icon, c.color, c.kind, companyId],
        );
      }
    }

    // --- Movimientos: de la empresa. Borrar un usuario ya no puede borrar los movimientos que registró ---
    for (const table of ['incomes', 'expenses']) {
      await q.query(`ALTER TABLE "${table}" ADD "company_id" uuid`);
      await q.query(`UPDATE "${table}" SET "company_id" = $1`, [companyId]);
      await q.query(`
        ALTER TABLE "${table}"
          ALTER COLUMN "company_id" SET NOT NULL,
          DROP CONSTRAINT "FK_${table}_user",
          ADD CONSTRAINT "FK_${table}_user" FOREIGN KEY ("user_id") REFERENCES "users"("id") ON DELETE RESTRICT,
          ADD CONSTRAINT "FK_${table}_company" FOREIGN KEY ("company_id") REFERENCES "companies"("id") ON DELETE RESTRICT`);
      await q.query(`CREATE INDEX "IDX_${table}_company_date" ON "${table}" ("company_id", "date")`);
    }
  }

  public async down(q: QueryRunner): Promise<void> {
    // Las categorías vuelven a ser de una persona: con varios usuarios por empresa no hay a quién asignarlas.
    const shared = await q.query(
      `SELECT 1 FROM "users" WHERE "company_id" IS NOT NULL GROUP BY "company_id" HAVING COUNT(*) > 1 LIMIT 1`,
    );
    if (shared.length > 0) {
      throw new Error('No se puede revertir: hay empresas con más de un usuario. Restaura un respaldo.');
    }

    for (const table of ['incomes', 'expenses']) {
      await q.query(`DROP INDEX "IDX_${table}_company_date"`);
      await q.query(`
        ALTER TABLE "${table}"
          DROP COLUMN "company_id",
          DROP CONSTRAINT "FK_${table}_user",
          ADD CONSTRAINT "FK_${table}_user" FOREIGN KEY ("user_id") REFERENCES "users"("id") ON DELETE CASCADE`);
    }

    await q.query(`DROP INDEX "IDX_categories_company_name"`);
    await q.query(`ALTER TABLE "categories" ADD "user_id" uuid`);
    await q.query(
      `UPDATE "categories" c SET "user_id" = u."id" FROM "users" u WHERE u."company_id" = c."company_id"`,
    );
    await q.query(`DELETE FROM "categories" WHERE "user_id" IS NULL`);
    await q.query(`
      ALTER TABLE "categories"
        DROP COLUMN "company_id",
        ALTER COLUMN "user_id" SET NOT NULL,
        ADD CONSTRAINT "FK_categories_user" FOREIGN KEY ("user_id") REFERENCES "users"("id") ON DELETE CASCADE`);
    await q.query(`CREATE UNIQUE INDEX "IDX_categories_user_name" ON "categories" ("user_id", "name")`);

    await q.query(`ALTER TABLE "users" ADD "currency" char(3) NOT NULL DEFAULT 'USD'`);
    await q.query(
      `UPDATE "users" u SET "currency" = c."currency" FROM "companies" c WHERE c."id" = u."company_id"`,
    );
    await q.query(`DELETE FROM "users" WHERE "role" = 'super_admin'`);
    await q.query(`ALTER TABLE "users" DROP COLUMN "company_id", DROP COLUMN "role", DROP COLUMN "active"`);
    await q.query(`DROP TYPE "user_role"`);
    await q.query(`DROP TABLE "companies"`);
  }
}
