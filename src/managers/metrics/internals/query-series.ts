import type { Kysely } from "kysely";
import type { Database } from "../../database/types/database.ts";
import type { Series, SeriesQuery } from "../types/series.ts";
import { SeriesResolution } from "../types/series.ts";
import { chooseResolution } from "./choose-resolution.ts";

export const querySeries = async (db: Kysely<Database>, query: SeriesQuery, now: Date): Promise<Series> => {
  const resolution = chooseResolution(query.from, query.to, now);

  if (resolution === SeriesResolution.Raw) {
    const rows = await db
      .selectFrom("metric_samples")
      .select(["recorded_at", "value"])
      .where("machine", "=", query.machine)
      .where("subject", "=", query.subject)
      .where("metric", "=", query.metric)
      .where("recorded_at", ">=", query.from)
      .where("recorded_at", "<=", query.to)
      .orderBy("recorded_at")
      .execute();
    return { resolution, points: rows.map((row) => ({ at: row.recorded_at, value: row.value, min: row.value, max: row.value })) };
  }

  const rows = await db
    .selectFrom("metric_rollups")
    .select(["bucket_start", "avg_value", "min_value", "max_value"])
    .where("machine", "=", query.machine)
    .where("subject", "=", query.subject)
    .where("metric", "=", query.metric)
    .where("bucket_start", ">=", query.from)
    .where("bucket_start", "<=", query.to)
    .orderBy("bucket_start")
    .execute();
  return {
    resolution,
    points: rows.map((row) => ({ at: row.bucket_start, value: row.avg_value, min: row.min_value, max: row.max_value })),
  };
};
