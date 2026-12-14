import type { DatabaseManager } from "../database/database-manager.ts";
import { insertSamples } from "./internals/insert-samples.ts";
import { listSubjects } from "./internals/list-subjects.ts";
import { purgeMetrics } from "./internals/purge-metrics.ts";
import { querySeries } from "./internals/query-series.ts";
import { rollupSamples } from "./internals/rollup-samples.ts";
import type { MetricSample } from "./types/metric-sample.ts";
import type { Series, SeriesQuery } from "./types/series.ts";

export class MetricsManager {
  private readonly database: DatabaseManager;

  constructor(database: DatabaseManager) {
    this.database = database;
  }

  record = (samples: MetricSample[]): Promise<void> => insertSamples(this.database.db, samples);

  rollup = (now: Date = new Date()): Promise<void> => rollupSamples(this.database.db, now);

  purge = (now: Date = new Date()): Promise<void> => purgeMetrics(this.database.db, now);

  getSeries = (query: SeriesQuery, now: Date = new Date()): Promise<Series> =>
    querySeries(this.database.db, query, now);

  listSubjects = (machine: string, since: Date): Promise<string[]> =>
    listSubjects(this.database.db, machine, since);
}
