import type { MachineId } from "../../dictionaries/machines/types/machine-id.ts";
import type { HealthStatus } from "./health-status.ts";
import type { ServiceDefinition } from "./service-definition.ts";

export interface ServiceStatus {
  machine: MachineId;
  definition: ServiceDefinition;
  state: string;
  health: HealthStatus;
  restartCount: number;
}
