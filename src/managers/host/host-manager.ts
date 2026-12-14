import { readFile } from "node:fs/promises";
import { join } from "node:path";
import { isDefined } from "../../commons/helpers/is-defined.ts";
import { round } from "../../commons/helpers/round.ts";
import { sleep } from "../../commons/helpers/sleep.ts";
import type { DiskUsage } from "../../commons/types/disk-usage.ts";
import type { HostOverview } from "../../commons/types/host-overview.ts";
import type { HostResources } from "../../commons/types/host-resources.ts";
import type { DiskConfig, HostSourceConfig } from "../../core/config/types/config.ts";
import { computeCpuPercent } from "./internals/compute-cpu-percent.ts";
import { parseBootTime } from "./internals/parse-boot-time.ts";
import { parseCpuTimes } from "./internals/parse-cpu-times.ts";
import { parseMeminfo } from "./internals/parse-meminfo.ts";
import { readDiskUsage } from "./internals/read-disk-usage.ts";

const CPU_SAMPLE_MS = 500;

export class HostManager {
  private readonly config: HostSourceConfig;

  constructor(config: HostSourceConfig) {
    this.config = config;
  }

  get disks(): readonly DiskConfig[] {
    return this.config.disks;
  }

  getOverview = async (): Promise<HostOverview> => {
    const [resources, temperatureC, disks, bootedAt] = await Promise.all([
      this.getResources().catch(() => null),
      this.getTemperature().catch(() => null),
      this.getDisks(),
      this.getBootTime().catch(() => null),
    ]);
    return { resources, temperatureC, disks, bootedAt };
  };

  getTemperature = async (): Promise<number> => {
    const raw = await this.read("sys/class/thermal/thermal_zone0/temp");
    return round(Number(raw.trim()) / 1000);
  };

  getBootTime = async (): Promise<Date | null> => parseBootTime(await this.read("proc/stat"));

  private getResources = async (): Promise<HostResources> => {
    const before = parseCpuTimes(await this.read("proc/stat"));
    await sleep(CPU_SAMPLE_MS);
    const after = parseCpuTimes(await this.read("proc/stat"));
    const mem = parseMeminfo(await this.read("proc/meminfo"));
    if (!before || !after || !mem) throw new Error("Format de /proc inattendu");

    const memUsedMB = mem.totalMB - mem.availableMB;
    return {
      cpuPercent: computeCpuPercent(before, after),
      memUsedMB,
      memTotalMB: mem.totalMB,
      memPercent: round((memUsedMB / mem.totalMB) * 100),
    };
  };

  private getDisks = async (): Promise<DiskUsage[]> => {
    const disks = await Promise.all(this.config.disks.map((disk) => readDiskUsage(disk).catch(() => null)));
    return disks.filter(isDefined);
  };

  private read = (relativePath: string): Promise<string> =>
    readFile(join(this.config.root, relativePath), "utf8");
}
