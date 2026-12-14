import type { Kysely } from "kysely";
import { sql } from "kysely";
import type { Database } from "../../database/types/database.ts";
import { floorToBucket } from "./floor-to-bucket.ts";
import { BUCKET_SECONDS, ROLLUP_LOOKBACK_MS } from "./retention.ts";

/** Idempotent : une tranche déjà présente est remplacée. */
export const rollupSamples = async (db: Kysely<Database>, now: Date): Promise<void> => {
  const to = floorToBucket(now);
  const from = floorToBucket(new Date(now.getTime() - ROLLUP_LOOKBACK_MS));

  await sql`
    INSERT INTO metric_rollups (machine, subject, metric, bucket_start, avg_value, min_value, max_value, samples)
    SELECT machine, subject, metric,
           FROM_UNIXTIME(FLOOR(UNIX_TIMESTAMP(recorded_at) / ${BUCKET_SECONDS}) * ${BUCKET_SECONDS}) AS bucket,
           AVG(value), MIN(value), MAX(value), COUNT(*)
    FROM metric_samples
    WHERE recorded_at >= ${from} AND recorded_at < ${to}
    GROUP BY machine, subject, metric, bucket
    ON DUPLICATE KEY UPDATE
      avg_value = VALUES(avg_value),
      min_value = VALUES(min_value),
      max_value = VALUES(max_value),
      samples = VALUES(samples)
  `.execute(db);
};
