import type { PrinterOverview } from "../../commons/types/printer-overview.ts";
import type { MoonrakerSourceConfig } from "../../core/config/types/config.ts";
import { buildPrinterOverview } from "./internals/build-printer-overview.ts";
import { checkReachable } from "./internals/check-reachable.ts";
import { fetchMoonrakerResult } from "./internals/fetch-moonraker-result.ts";
import type { DirectoryResult, ProcStatsResult, ServerInfoResult, SystemInfoResult } from "./types/moonraker-responses.ts";

export class MoonrakerManager {
  private readonly config: MoonrakerSourceConfig;

  constructor(config: MoonrakerSourceConfig) {
    this.config = config;
  }

  get vpnPeer(): string | null {
    return this.config.vpnPeer;
  }

  getOverview = async (): Promise<PrinterOverview> => {
    const base = this.config.moonrakerUrl.replace(/\/+$/, "");
    const [serverInfo, procStats, systemInfo, directory, mainsailUp, crowsnestUp] = await Promise.all([
      fetchMoonrakerResult<ServerInfoResult>(`${base}/server/info`),
      fetchMoonrakerResult<ProcStatsResult>(`${base}/machine/proc_stats`),
      fetchMoonrakerResult<SystemInfoResult>(`${base}/machine/system_info`),
      // « gcodes » est une racine toujours présente, lue ici pour son disk_usage.
      fetchMoonrakerResult<DirectoryResult>(`${base}/server/files/directory?path=gcodes`),
      checkReachable(this.config.mainsailUrl),
      checkReachable(this.config.crowsnestUrl),
    ]);
    return buildPrinterOverview({ serverInfo, procStats, systemInfo, directory, mainsailUp, crowsnestUp });
  };
}
