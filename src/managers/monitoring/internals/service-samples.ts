import type { ServiceOverview } from "../../../commons/types/service-overview.ts";
import { serviceSubject } from "../../../dictionaries/metrics/derived/service-subject.ts";
import { MetricName } from "../../../dictionaries/metrics/types/metric-name.ts";
import type { MetricSample } from "../../metrics/types/metric-sample.ts";

export const serviceSamples = (services: ServiceOverview[], at: Date): MetricSample[] => services.flatMap((service) => {
  if (!service.usage) return [];
  const base = { machine: service.machine, subject: serviceSubject(service.definition.id), at };
  return [
    { ...base, metric: MetricName.Cpu, value: service.usage.cpuPercent },
    { ...base, metric: MetricName.MemoryUsed, value: service.usage.memUsageMB },
  ];
});
