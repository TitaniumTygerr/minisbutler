import type { Kysely } from "kysely";
import type { Database } from "../../database/types/database.ts";
import type { MetricSample } from "../types/metric-sample.ts";

export const insertSamples = async (db: Kysely<Database>, samples: MetricSample[]): Promise<void> => {
  if (samples.length === 0) return;
  await db
    .insertInto("metric_samples")
    .values(
      samples.map((sample) => ({
        machine: sample.machine,
        subject: sample.subject,
        metric: sample.metric,
        recorded_at: sample.at,
        value: sample.value,
      })),
    )
    .ignore()
    .execute();
};
