import { bytesToGb } from "../../../commons/helpers/bytes-to-gb.ts";
import { round } from "../../../commons/helpers/round.ts";
import { KlippyState } from "../../../commons/types/klippy-state.ts";
import type { PrinterOverview, PrinterStorage } from "../../../commons/types/printer-overview.ts";
import type { MoonrakerResponses } from "../types/moonraker-responses.ts";
import { buildPrinterResources } from "./build-printer-resources.ts";

const KLIPPY_STATES = new Set<string>(Object.values(KlippyState));

export const buildPrinterOverview = (responses: MoonrakerResponses): PrinterOverview => {
  const { serverInfo, procStats, directory, mainsailUp, crowsnestUp } = responses;
  const moonrakerUp = serverInfo !== null;
  const klippyState = serverInfo && KLIPPY_STATES.has(serverInfo.klippy_state) ? (serverInfo.klippy_state as KlippyState) : null;

  const disk = directory?.disk_usage;
  const storage: PrinterStorage | null = disk
    ? {
        usedGB: bytesToGb(disk.used),
        totalGB: bytesToGb(disk.total),
        percent: disk.total > 0 ? round((disk.used / disk.total) * 100) : 0,
      }
    : null;

  return {
    reachable: moonrakerUp || mainsailUp,
    cpuTempC: procStats?.cpu_temp != null ? round(procStats.cpu_temp) : null,
    resources: procStats ? buildPrinterResources(procStats) : null,
    uptimeSec: procStats?.system_uptime ?? null,
    throttled: procStats?.throttled_state ?? null,
    storage,
    mainsailUp,
    moonrakerUp,
    klippyState,
    crowsnestUp,
  };
};
