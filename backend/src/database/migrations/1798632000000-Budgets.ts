import { MigrationInterface, QueryRunner } from 'typeorm';

/** Plan de gastos: límite máximo por categoría, como % del ingreso o monto fijo por quincena. */
export class Budgets1798632000000 implements MigrationInterface {
  name = 'Budgets1798632000000';

  public async up(q: QueryRunner): Promise<void> {
    await q.query(`CREATE TYPE "budget_limit_type" AS ENUM ('percent', 'amount')`);
    await q.query(`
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
      )`);
    await q.query(`CREATE INDEX "IDX_budgets_company" ON "budgets" ("company_id")`);
    // Supabase publica el esquema por su API REST: sin políticas, nadie entra por ahí.
    await q.query(`ALTER TABLE "budgets" ENABLE ROW LEVEL SECURITY`);
  }

  public async down(q: QueryRunner): Promise<void> {
    await q.query(`DROP TABLE "budgets"`);
    await q.query(`DROP TYPE "budget_limit_type"`);
  }
}
