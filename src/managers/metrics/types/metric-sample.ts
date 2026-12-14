import type { MachineId } from "../../../dictionaries/machines/types/machine-id.ts";
import type { MetricName } from "../../../dictionaries/metrics/types/metric-name.ts";

export interface MetricSample {
  machine: MachineId;
  subject: string;
  metric: MetricName;
  value: number;
  at: Date;
}
