import type { MachineId } from "../../../dictionaries/machines/types/machine-id.ts";
import type { MetricName } from "../../../dictionaries/metrics/types/metric-name.ts";

export enum SeriesResolution {
  Raw = "raw",
  FiveMinutes = "5m",
}

export interface SeriesQuery {
  machine: MachineId;
  subject: string;
  metric: MetricName;
  from: Date;
  to: Date;
}

export interface SeriesPoint {
  at: Date;
  value: number;
  min: number;
  max: number;
}

export interface Series {
  resolution: SeriesResolution;
  points: SeriesPoint[];
}
