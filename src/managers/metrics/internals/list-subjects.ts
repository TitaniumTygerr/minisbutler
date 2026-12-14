import type { Kysely } from "kysely";
import type { Database } from "../../database/types/database.ts";

export const listSubjects = async (db: Kysely<Database>, machine: string, since: Date): Promise<string[]> => {
  const [raw, rollups] = await Promise.all([
    db.selectFrom("metric_samples").select("subject").distinct().where("machine", "=", machine).where("recorded_at", ">=", since).execute(),
    db.selectFrom("metric_rollups").select("subject").distinct().where("machine", "=", machine).where("bucket_start", ">=", since).execute(),
  ]);
  return [...new Set([...raw, ...rollups].map((row) => row.subject))];
};
