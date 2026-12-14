import { HealthStatus } from "../../src/commons/types/health-status.ts";
import type { ServiceStatus } from "../../src/commons/types/service-status.ts";
import { MachineId } from "../../src/dictionaries/machines/types/machine-id.ts";
import { ServiceCategory } from "../../src/dictionaries/service-categories/types/service-category.ts";

export const serviceStatus = (overrides: Partial<ServiceStatus> & { id?: string; category?: ServiceCategory } = {}): ServiceStatus => {
  const { id = "jellyfin", category = ServiceCategory.Apps, ...status } = overrides;
  return {
    machine: MachineId.MiniLab,
    definition: {
      id,
      containerName: id,
      label: id.charAt(0).toUpperCase() + id.slice(1),
      emoji: "📦",
      category,
      controllable: true,
    },
    state: "running",
    health: HealthStatus.None,
    restartCount: 0,
    ...status,
  };
};
