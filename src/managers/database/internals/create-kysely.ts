import { CompiledQuery, Kysely, MysqlDialect } from "kysely";
import { createPool } from "mysql2";
import type { Database } from "../types/database.ts";

export const createKysely = (databaseUrl: string): Kysely<Database> => {
  const pool = createPool({
    uri: databaseUrl,
    timezone: "Z",
    connectionLimit: 5,
    supportBigNumbers: true,
  });

  return new Kysely<Database>({
    dialect: new MysqlDialect({
      pool,
      onCreateConnection: async (connection) => {
        await connection.executeQuery(CompiledQuery.raw("SET time_zone = '+00:00'"));
      },
    }),
  });
};
