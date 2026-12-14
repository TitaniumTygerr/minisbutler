import type { DiskUsage } from "./disk-usage.ts";
import type { HostResources } from "./host-resources.ts";

export interface HostOverview {
  resources: HostResources | null;
  temperatureC: number | null;
  disks: DiskUsage[];
  bootedAt: Date | null;
}
