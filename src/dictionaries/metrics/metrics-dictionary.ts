import type { MetricDefinition } from "./types/metric-definition.ts";
import { MetricName } from "./types/metric-name.ts";

export const METRICS: Record<MetricName, MetricDefinition> = {
  [MetricName.Cpu]: { label: "CPU", unit: "%", max: null },
  [MetricName.Memory]: { label: "RAM", unit: "%", max: 100 },
  [MetricName.MemoryUsed]: { label: "RAM utilisée", unit: "Mo", max: null },
  [MetricName.Temperature]: { label: "Température", unit: "°C", max: null },
  [MetricName.Disk]: { label: "Disque", unit: "%", max: 100 },
};

export const MACHINE_SUBJECT = "";
export const DISK_SUBJECT_PREFIX = "disk:";
export const SERVICE_SUBJECT_PREFIX = "service:";
