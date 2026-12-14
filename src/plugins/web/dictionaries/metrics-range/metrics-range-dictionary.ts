import { MetricsRange } from "./types/metrics-range.ts";

interface MetricsRangeDefinition {
  label: string;
  durationMs: number;
}

export const METRICS_RANGES: Record<MetricsRange, MetricsRangeDefinition> = {
  [MetricsRange.SixHours]: { label: "6 h", durationMs: 6 * 3_600_000 },
  [MetricsRange.Day]: { label: "24 h", durationMs: 24 * 3_600_000 },
  [MetricsRange.Week]: { label: "7 jours", durationMs: 7 * 24 * 3_600_000 },
  [MetricsRange.Month]: { label: "30 jours", durationMs: 30 * 24 * 3_600_000 },
};
