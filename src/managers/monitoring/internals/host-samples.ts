import type { HostOverview } from "../../../commons/types/host-overview.ts";
import { MACHINE_SUBJECT } from "../../../dictionaries/metrics/metrics-dictionary.ts";
import { diskSubject } from "../../../dictionaries/metrics/derived/disk-subject.ts";
import { MetricName } from "../../../dictionaries/metrics/types/metric-name.ts";
import type { MachineId } from "../../../dictionaries/machines/types/machine-id.ts";
import type { MetricSample } from "../../metrics/types/metric-sample.ts";

export const hostSamples = (machine: MachineId, host: HostOverview, at: Date): MetricSample[] => {
  const samples: MetricSample[] = [];
  const add = (subject: string, metric: MetricName, value: number) => samples.push({ machine, subject, metric, value, at });

  if (host.resources) {
    add(MACHINE_SUBJECT, MetricName.Cpu, host.resources.cpuPercent);
    add(MACHINE_SUBJECT, MetricName.Memory, host.resources.memPercent);
    add(MACHINE_SUBJECT, MetricName.MemoryUsed, host.resources.memUsedMB);
  }
  if (host.temperatureC !== null) add(MACHINE_SUBJECT, MetricName.Temperature, host.temperatureC);
  for (const disk of host.disks) add(diskSubject(disk.id), MetricName.Disk, disk.percent);

  return samples;
};
