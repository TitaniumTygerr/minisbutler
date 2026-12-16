import type { ThrottledState } from "../../../commons/types/throttled-state.ts";

export interface ServerInfoResult {
  klippy_state: string;
}

export interface ProcStatsResult {
  throttled_state: ThrottledState;
  cpu_temp: number | null;
  system_cpu_usage: Record<string, number>;
  system_memory: { total: number; available: number };
  system_uptime: number;
}

export interface DirectoryResult {
  disk_usage: { total: number; used: number };
}

export interface MoonrakerResponses {
  serverInfo: ServerInfoResult | null;
  procStats: ProcStatsResult | null;
  directory: DirectoryResult | null;
  mainsailUp: boolean;
  crowsnestUp: boolean;
}
