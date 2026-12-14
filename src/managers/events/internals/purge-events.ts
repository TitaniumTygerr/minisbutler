import type { Kysely } from "kysely";
import type { Database } from "../../database/types/database.ts";

export const purgeEvents = async (db: Kysely<Database>, olderThan: Date): Promise<void> => {
  await db.deleteFrom("events").where("created_at", "<", olderThan).execute();
};
