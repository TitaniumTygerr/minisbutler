import type { FastifyBaseLogger } from "fastify";
import type { Kysely } from "kysely";
import { Migrator } from "kysely/migration";
import { MIGRATIONS } from "../migrations/migrations.ts";
import type { Database } from "../types/database.ts";

export const runMigrations = async (db: Kysely<Database>, logger: FastifyBaseLogger): Promise<void> => {
  const migrator = new Migrator({
    db,
    provider: { getMigrations: () => Promise.resolve(MIGRATIONS) },
    migrationTableName: "kysely_migrations",
    migrationLockTableName: "kysely_migrations_lock",
  });

  const { error, results } = await migrator.migrateToLatest();

  for (const result of results ?? []) {
    if (result.status === "Success") logger.info(`Migration appliquée : ${result.migrationName}`);
    else if (result.status === "Error") logger.error(`Migration en échec : ${result.migrationName}`);
  }

  if (error) throw error;
};
