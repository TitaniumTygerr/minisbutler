import type { ContainerStats } from "dockerode";
import { round } from "../../../commons/helpers/round.ts";
import type { ResourceUsage } from "../../../commons/types/resource-usage.ts";

export const computeResourceUsage = (stats: ContainerStats): ResourceUsage => {
  const cpuDelta = stats.cpu_stats.cpu_usage.total_usage - stats.precpu_stats.cpu_usage.total_usage;
  const systemDelta = (stats.cpu_stats.system_cpu_usage ?? 0) - (stats.precpu_stats.system_cpu_usage ?? 0);
  const cpuCount = stats.cpu_stats.online_cpus || stats.cpu_stats.cpu_usage.percpu_usage?.length || 1;
  const cpuPercent = systemDelta > 0 && cpuDelta > 0 ? (cpuDelta / systemDelta) * cpuCount * 100 : 0;

  // Le cache de pages n'est pas de la RAM réellement consommée (cgroup v2 : inactive_file).
  const memStats = stats.memory_stats.stats as Record<string, number> | undefined;
  const cache = memStats?.["inactive_file"] ?? memStats?.["total_inactive_file"] ?? 0;
  const memUsage = Math.max(0, (stats.memory_stats.usage ?? 0) - cache);
  const memLimit = stats.memory_stats.limit || 1;

  return {
    cpuPercent: round(cpuPercent),
    memUsageMB: Math.round(memUsage / 1024 / 1024),
    memPercent: round((memUsage / memLimit) * 100),
  };
};
