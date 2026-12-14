import type { Kysely } from "kysely";
import type { Database } from "../../database/types/database.ts";
import { RAW_RETENTION_MS, ROLLUP_RETENTION_MS } from "./retention.ts";

export const purgeMetrics = async (db: Kysely<Database>, now: Date): Promise<void> => {
  await db.deleteFrom("metric_samples").where("recorded_at", "<", new Date(now.getTime() - RAW_RETENTION_MS)).execute();
  await db.deleteFrom("metric_rollups").where("bucket_start", "<", new Date(now.getTime() - ROLLUP_RETENTION_MS)).execute();
};
