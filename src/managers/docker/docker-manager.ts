import type Dockerode from "dockerode";
import type { ResourceUsage } from "../../commons/types/resource-usage.ts";
import { ServiceAction } from "../../commons/types/service-action.ts";
import type { ServiceStatus } from "../../commons/types/service-status.ts";
import type { MachineId } from "../../dictionaries/machines/types/machine-id.ts";
import { computeResourceUsage } from "./internals/compute-resource-usage.ts";
import { createDockerClient } from "./internals/create-docker-client.ts";
import { execInContainer } from "./internals/exec-in-container.ts";
import { listServices } from "./internals/list-services.ts";

const STOP_TIMEOUT_SECONDS = 10;

export class DockerManager {
  private readonly machine: MachineId;
  private readonly docker: Dockerode;

  constructor(machine: MachineId, dockerHost: string) {
    this.machine = machine;
    this.docker = createDockerClient(dockerHost);
  }

  listServices = (): Promise<ServiceStatus[]> => listServices(this.docker, this.machine);

  getResourceUsage = async (containerName: string): Promise<ResourceUsage> => {
    const stats = await this.docker.getContainer(containerName).stats({ stream: false });
    return computeResourceUsage(stats);
  };

  control = async (containerName: string, action: ServiceAction): Promise<void> => {
    const container = this.docker.getContainer(containerName);
    switch (action) {
      case ServiceAction.Start:
        await container.start();
        return;
      case ServiceAction.Stop:
        await container.stop({ t: STOP_TIMEOUT_SECONDS });
        return;
      case ServiceAction.Restart:
        await container.restart({ t: STOP_TIMEOUT_SECONDS });
        return;
    }
  };

  exec = (containerName: string, cmd: string[]): Promise<string> =>
    execInContainer(this.docker, containerName, cmd);
}
