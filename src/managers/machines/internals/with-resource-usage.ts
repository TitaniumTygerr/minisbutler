import type { ServiceOverview } from "../../../commons/types/service-overview.ts";
import type { ServiceStatus } from "../../../commons/types/service-status.ts";
import type { DockerManager } from "../../docker/docker-manager.ts";

export const withResourceUsage = async (docker: DockerManager, services: ServiceStatus[]): Promise<ServiceOverview[]> => Promise.all(
  services.map(async (service) => ({
    ...service,
    usage:
      service.state === "running"
        ? await docker.getResourceUsage(service.definition.containerName).catch(() => null)
        : null,
  })),
);
