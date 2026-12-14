import type { PrinterOverview } from "../../../commons/types/printer-overview.ts";
import type { MachineId } from "../../../dictionaries/machines/types/machine-id.ts";
import { diskSubject } from "../../../dictionaries/metrics/derived/disk-subject.ts";
import { MACHINE_SUBJECT } from "../../../dictionaries/metrics/metrics-dictionary.ts";
import { MetricName } from "../../../dictionaries/metrics/types/metric-name.ts";
import type { MetricSample } from "../../metrics/types/metric-sample.ts";

const PRINTER_STORAGE_DISK_ID = "storage";

export const printerSamples = (machine: MachineId, printer: PrinterOverview, at: Date): MetricSample[] => {
  if (!printer.reachable) return [];
  const samples: MetricSample[] = [];
  const add = (subject: string, metric: MetricName, value: number) => samples.push({ machine, subject, metric, value, at });

  if (printer.cpuPercent !== null) add(MACHINE_SUBJECT, MetricName.Cpu, printer.cpuPercent);
  if (printer.cpuTempC !== null) add(MACHINE_SUBJECT, MetricName.Temperature, printer.cpuTempC);
  if (printer.storage) add(diskSubject(PRINTER_STORAGE_DISK_ID), MetricName.Disk, printer.storage.percent);

  return samples;
};
