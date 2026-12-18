import { join } from "node:path";
import { isDefined } from "../../commons/helpers/is-defined.ts";
import { round } from "../../commons/helpers/round.ts";
import type { DiskUsage } from "../../commons/types/disk-usage.ts";
import type { HostOverview } from "../../commons/types/host-overview.ts";
import type { HostResources } from "../../commons/types/host-resources.ts";
import type { DiskConfig, HostSourceConfig } from "../../core/config/types/config.ts";
import type { FilesManager } from "../files/files-manager.ts";
import { computeCpuPercent } from "./internals/compute-cpu-percent.ts";
import { parseBootTime } from "./internals/parse-boot-time.ts";
import { parseCpuCount } from "./internals/parse-cpu-count.ts";
import { parseCpuTimes } from "./internals/parse-cpu-times.ts";
import { parseMeminfo } from "./internals/parse-meminfo.ts";
import { readDiskUsage } from "./internals/read-disk-usage.ts";

const CPU_MIN_WINDOW_MS = 500;

interface CpuReading {
  times: number[];
  at: number;
  percent: number;
}

export class HostManager {
  private readonly config: HostSourceConfig;
  private readonly files: FilesManager;
  private lastCpu: CpuReading | null = null;

  constructor(config: HostSourceConfig, files: FilesManager) {
    this.config = config;
    this.files = files;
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

  private getTemperature = async (): Promise<number> => {
    const raw = await this.read("sys/class/thermal/thermal_zone0/temp");
    return round(Number(raw.trim()) / 1000);
  };

  private getBootTime = async (): Promise<Date | null> => parseBootTime(await this.read("proc/stat"));

  private getResources = async (): Promise<HostResources> => {
    const procStat = await this.read("proc/stat");
    const cpuPercent = this.averageCpuPercent(procStat);
    const mem = parseMeminfo(await this.read("proc/meminfo"));
    if (!mem) throw new Error("Format de /proc/meminfo inattendu");

    const memUsedMB = mem.totalMB - mem.availableMB;
    return {
      cpuPercent,
      cpuCount: parseCpuCount(procStat),
      memUsedMB,
      memTotalMB: mem.totalMB,
      memPercent: round((memUsedMB / mem.totalMB) * 100),
    };
  };

  // Moyenne depuis le relevé précédent (depuis le boot pour le premier) : une fenêtre courte tombait sur les docker stats du même relevé.
  private averageCpuPercent = (procStat: string): number => {
    const last = this.lastCpu;
    if (last && Date.now() - last.at < CPU_MIN_WINDOW_MS) return last.percent;
    const times = parseCpuTimes(procStat);
    if (!times) throw new Error("Format de /proc/stat inattendu");
    const percent = computeCpuPercent(last?.times ?? [], times);
    this.lastCpu = { times, at: Date.now(), percent };
    return percent;
  };

  private getDisks = async (): Promise<DiskUsage[]> => {
    const disks = await Promise.all(this.config.disks.map((disk) => readDiskUsage(disk, this.files).catch(() => null)));
    return disks.filter(isDefined);
  };

  private read = (relativePath: string): Promise<string> => this.files.read(join(this.config.root, relativePath));
}
