import { round } from "../../../commons/helpers/round.ts";
import type { HostResources } from "../../../commons/types/host-resources.ts";
import type { ProcStatsResult } from "../types/moonraker-responses.ts";

export const buildPrinterResources = ({ system_cpu_usage, system_memory }: ProcStatsResult): HostResources => {
  const { cpu = 0, ...cores } = system_cpu_usage;
  const memUsedKB = system_memory.total - system_memory.available;
  return {
    cpuPercent: round(cpu),
    cpuCount: Object.keys(cores).length,
    memUsedMB: Math.round(memUsedKB / 1024),
    memTotalMB: Math.round(system_memory.total / 1024),
    memPercent: round((memUsedKB / system_memory.total) * 100),
  };
};
