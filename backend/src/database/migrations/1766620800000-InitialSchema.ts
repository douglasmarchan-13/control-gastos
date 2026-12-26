import { MigrationInterface, QueryRunner } from 'typeorm';

export class InitialSchema1766620800000 implements MigrationInterface {
  name = 'InitialSchema1766620800000';

  public async up(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(`CREATE EXTENSION IF NOT EXISTS "pgcrypto"`);

    await queryRunner.query(`
      CREATE TABLE "users" (
        "id" uuid NOT NULL DEFAULT gen_random_uuid(),
        "email" varchar(160) NOT NULL,
        "name" varchar(100) NOT NULL,
        "password_hash" varchar(255) NOT NULL,
        "currency" char(3) NOT NULL DEFAULT 'USD',
        "created_at" timestamptz NOT NULL DEFAULT now(),
        "updated_at" timestamptz NOT NULL DEFAULT now(),
        CONSTRAINT "PK_users" PRIMARY KEY ("id"),
        CONSTRAINT "UQ_users_email" UNIQUE ("email")
      )`);

    await queryRunner.query(`CREATE TYPE "category_kind" AS ENUM ('essential', 'discretionary')`);

    await queryRunner.query(`
      CREATE TABLE "categories" (
        "id" uuid NOT NULL DEFAULT gen_random_uuid(),
        "name" varchar(60) NOT NULL,
        "icon" varchar(16) NOT NULL DEFAULT '💸',
        "color" varchar(9) NOT NULL DEFAULT '#6366f1',
        "kind" "category_kind" NOT NULL DEFAULT 'essential',
        "user_id" uuid NOT NULL,
        "created_at" timestamptz NOT NULL DEFAULT now(),
        CONSTRAINT "PK_categories" PRIMARY KEY ("id"),
        CONSTRAINT "FK_categories_user" FOREIGN KEY ("user_id") REFERENCES "users"("id") ON DELETE CASCADE
      )`);
    await queryRunner.query(
      `CREATE UNIQUE INDEX "IDX_categories_user_name" ON "categories" ("user_id", "name")`,
    );

    await queryRunner.query(`
      CREATE TABLE "incomes" (
        "id" uuid NOT NULL DEFAULT gen_random_uuid(),
        "amount" numeric(12,2) NOT NULL CHECK ("amount" > 0),
        "description" varchar(120) NOT NULL,
        "date" date NOT NULL,
        "user_id" uuid NOT NULL,
        "created_at" timestamptz NOT NULL DEFAULT now(),
        "updated_at" timestamptz NOT NULL DEFAULT now(),
        CONSTRAINT "PK_incomes" PRIMARY KEY ("id"),
        CONSTRAINT "FK_incomes_user" FOREIGN KEY ("user_id") REFERENCES "users"("id") ON DELETE CASCADE
      )`);
    await queryRunner.query(`CREATE INDEX "IDX_incomes_user_date" ON "incomes" ("user_id", "date")`);

    await queryRunner.query(`
      CREATE TABLE "expenses" (
        "id" uuid NOT NULL DEFAULT gen_random_uuid(),
        "amount" numeric(12,2) NOT NULL CHECK ("amount" > 0),
        "description" varchar(120) NOT NULL,
        "note" varchar(500),
        "date" date NOT NULL,
        "category_id" uuid NOT NULL,
        "user_id" uuid NOT NULL,
        "created_at" timestamptz NOT NULL DEFAULT now(),
        "updated_at" timestamptz NOT NULL DEFAULT now(),
        CONSTRAINT "PK_expenses" PRIMARY KEY ("id"),
        CONSTRAINT "FK_expenses_category" FOREIGN KEY ("category_id") REFERENCES "categories"("id") ON DELETE RESTRICT,
        CONSTRAINT "FK_expenses_user" FOREIGN KEY ("user_id") REFERENCES "users"("id") ON DELETE CASCADE
      )`);
    await queryRunner.query(`CREATE INDEX "IDX_expenses_user_date" ON "expenses" ("user_id", "date")`);
    await queryRunner.query(`CREATE INDEX "IDX_expenses_category" ON "expenses" ("category_id")`);
  }

  public async down(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(`DROP TABLE "expenses"`);
    await queryRunner.query(`DROP TABLE "incomes"`);
    await queryRunner.query(`DROP TABLE "categories"`);
    await queryRunner.query(`DROP TYPE "category_kind"`);
    await queryRunner.query(`DROP TABLE "users"`);
  }
}
