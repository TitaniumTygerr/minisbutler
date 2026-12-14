import { MetricsRange } from "../types/metrics-range.ts";

const RANGES = new Set<string>(Object.values(MetricsRange));

export const parseMetricsRange = (value: string | undefined): MetricsRange =>
  value !== undefined && RANGES.has(value) ? (value as MetricsRange) : MetricsRange.Day;
