import type { Machine } from "../../../../../managers/machines/types/machine.ts";
import type { MetricsRange } from "../../../dictionaries/metrics-range/types/metrics-range.ts";
import type { DrawnChart } from "./drawn-chart.ts";
import type { ServiceCharts } from "./service-charts.ts";

export interface MetricsPageData {
  machines: Machine[];
  machine: Machine;
  range: MetricsRange;
  from: Date;
  to: Date;
  machineCharts: DrawnChart[];
  diskCharts: DrawnChart[];
  serviceCharts: ServiceCharts[];
}
