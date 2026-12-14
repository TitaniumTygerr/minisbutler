import type Dockerode from "dockerode";
import { isDefined } from "../../../commons/helpers/is-defined.ts";
import type { ServiceStatus } from "../../../commons/types/service-status.ts";
import { DOCKER_LABELS } from "../../../dictionaries/docker-labels/docker-labels-dictionary.ts";
import type { MachineId } from "../../../dictionaries/machines/types/machine-id.ts";
import { parseHealthStatus } from "./parse-health-status.ts";
import { parseServiceLabels } from "./parse-service-labels.ts";

/** Le nombre de redémarrages et la santé ne sont que dans `inspect`, d'où un appel par conteneur. */
export const listServices = async (docker: Dockerode, machine: MachineId): Promise<ServiceStatus[]> => {
  const containers = await docker.listContainers({ all: true, filters: { label: [DOCKER_LABELS.service] } });

  const statuses = await Promise.all(
    containers.map(async (container): Promise<ServiceStatus | null> => {
      const containerName = (container.Names[0] ?? container.Id).replace(/^\//, "");
      const definition = parseServiceLabels(container.Labels, containerName);
      if (!definition) return null;

      // Un conteneur supprimé entre la liste et l'inspect est simplement ignoré.
      const info = await docker.getContainer(container.Id).inspect().catch(() => null);
      if (!info) return null;

      return {
        machine,
        definition,
        state: info.State.Status,
        health: parseHealthStatus(info.State.Health?.Status),
        restartCount: info.RestartCount,
      };
    }),
  );

  return statuses.filter(isDefined).sort((a, b) => a.definition.label.localeCompare(b.definition.label, "fr"));
};
