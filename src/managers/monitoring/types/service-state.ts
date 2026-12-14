import type { HealthStatus } from "../../../commons/types/health-status.ts";

export interface ServiceState {
  lastState: string;
  lastHealth: HealthStatus;
  lastRestartCount: number;
  /** Pas de nouvelle alerte de boucle de crash avant un changement d'état. */
  alertedRestart: boolean;
}
