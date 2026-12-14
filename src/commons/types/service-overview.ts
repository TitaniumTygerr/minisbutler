import type { ResourceUsage } from "./resource-usage.ts";
import type { ServiceStatus } from "./service-status.ts";

export interface ServiceOverview extends ServiceStatus {
  usage: ResourceUsage | null;
}
