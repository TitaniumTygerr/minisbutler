import { toErrorMessage } from "../../../commons/helpers/to-error-message.ts";
import type { DockerManager } from "../../docker/docker-manager.ts";
import type { Machine } from "../types/machine.ts";
import type { MachineSnapshot, ServicesSnapshot } from "../types/machine-snapshot.ts";
import { withResourceUsage } from "./with-resource-usage.ts";

const readServices = async (docker: DockerManager): Promise<ServicesSnapshot> => {
  try {
    return { list: await withResourceUsage(docker, await docker.listServices()) };
  } catch (err) {
    return { error: toErrorMessage(err) };
  }
};

export const readSnapshot = async (machine: Machine): Promise<MachineSnapshot> => {
  const at = new Date();
  const [host, services, printer] = await Promise.all([
    machine.host?.getOverview() ?? null,
    machine.docker ? readServices(machine.docker) : null,
    machine.moonraker?.getOverview() ?? null,
  ]);
  return { at, host, services, printer };
};
