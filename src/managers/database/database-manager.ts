import type { FastifyBaseLogger } from "fastify";
import type { Kysely } from "kysely";
import { createKysely } from "./internals/create-kysely.ts";
import { runMigrations } from "./internals/run-migrations.ts";
import type { Database } from "./types/database.ts";

export class DatabaseManager {
  readonly db: Kysely<Database>;
  private readonly logger: FastifyBaseLogger;

  constructor(databaseUrl: string, logger: FastifyBaseLogger) {
    this.db = createKysely(databaseUrl);
    this.logger = logger;
  }

  migrate = (): Promise<void> => runMigrations(this.db, this.logger);

  destroy = (): Promise<void> => this.db.destroy();
}
