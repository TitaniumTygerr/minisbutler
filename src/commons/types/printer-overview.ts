import type { HostResources } from "./host-resources.ts";
import type { KlippyState } from "./klippy-state.ts";
import type { ThrottledState } from "./throttled-state.ts";

export interface PrinterStorage {
  usedGB: number;
  totalGB: number;
  percent: number;
}

export interface PrinterOverview {
  reachable: boolean;
  cpuTempC: number | null;
  resources: HostResources | null;
  uptimeSec: number | null;
  throttled: ThrottledState | null;
  storage: PrinterStorage | null;
  mainsailUp: boolean;
  moonrakerUp: boolean;
  klippyState: KlippyState | null;
  crowsnestUp: boolean;
}
