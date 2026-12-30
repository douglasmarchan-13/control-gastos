import { MigrationInterface, QueryRunner } from 'typeorm';

/**
 * Agrega la categoría "Ahorro" a las empresas que ya existían (las nuevas la reciben de
 * `buildDefaultCategories`). Se omiten las que ya tengan una con ese nombre.
 */
export class SavingsCategory1798588800000 implements MigrationInterface {
  name = 'SavingsCategory1798588800000';

  public async up(q: QueryRunner): Promise<void> {
    await q.query(`
      INSERT INTO "categories" ("name", "icon", "color", "kind", "company_id")
      SELECT 'Ahorro', '🐷', '#10b981', 'essential', co."id"
      FROM "companies" co
      WHERE NOT EXISTS (
        SELECT 1 FROM "categories" c
        WHERE c."company_id" = co."id" AND LOWER(TRIM(c."name")) IN ('ahorro', 'ahorros')
      )`);
  }

  public async down(q: QueryRunner): Promise<void> {
    // Las que ya tienen gastos se conservan: borrarlas dejaría movimientos sin categoría.
    await q.query(`
      DELETE FROM "categories" c
      WHERE c."name" = 'Ahorro' AND c."icon" = '🐷' AND c."color" = '#10b981'
        AND NOT EXISTS (SELECT 1 FROM "expenses" e WHERE e."category_id" = c."id")`);
  }
}
