import type { ThrottledState } from "../../../commons/types/throttled-state.ts";

export interface ServerInfoResult {
  klippy_state: string;
}

export interface ProcStatsResult {
  moonraker_stats: { memory: number }[];
  throttled_state: ThrottledState;
  cpu_temp: number | null;
  system_cpu_usage: Record<string, number>;
  system_uptime: number;
}

export interface SystemInfoResult {
  system_info: {
    cpu_info: { total_memory: number };
  };
}

export interface DirectoryResult {
  disk_usage: { total: number; used: number };
}

export interface MoonrakerResponses {
  serverInfo: ServerInfoResult | null;
  procStats: ProcStatsResult | null;
  systemInfo: SystemInfoResult | null;
  directory: DirectoryResult | null;
  mainsailUp: boolean;
  crowsnestUp: boolean;
}
