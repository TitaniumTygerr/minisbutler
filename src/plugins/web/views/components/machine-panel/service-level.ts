import { HealthStatus } from "../../../../../commons/types/health-status.ts";
import type { ServiceStatus } from "../../../../../commons/types/service-status.ts";
import type { Level } from "../../../../../dictionaries/levels/types/level.ts";

type ServiceLevel = Level | "off";

interface ServiceLevelInfo {
  level: ServiceLevel;
  text: string;
}

export const serviceLevel = (service: ServiceStatus): ServiceLevelInfo => {
  switch (service.state) {
    case "running":
      if (service.health === HealthStatus.Unhealthy) return { level: "danger", text: "en mauvaise santé" };
      if (service.health === HealthStatus.Starting) return { level: "warn", text: "démarre" };
      return { level: "ok", text: "en ligne" };
    case "restarting":
      return { level: "warn", text: "redémarre" };
    case "exited":
    case "created":
      return { level: "off", text: "arrêté" };
    default:
      return { level: "danger", text: service.state };
  }
};
