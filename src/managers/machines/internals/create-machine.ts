import type { FastifyBaseLogger } from "fastify";
import type { MachineConfig } from "../../../core/config/types/config.ts";
import { MACHINES } from "../../../dictionaries/machines/machines-dictionary.ts";
import type { MachineId } from "../../../dictionaries/machines/types/machine-id.ts";
import { BackupManager } from "../../backup/backup-manager.ts";
import type { DatabaseManager } from "../../database/database-manager.ts";
import { DockerManager } from "../../docker/docker-manager.ts";
import { FilesManager } from "../../files/files-manager.ts";
import { HostManager } from "../../host/host-manager.ts";
import { MoonrakerManager } from "../../moonraker/moonraker-manager.ts";
import { WireGuardManager } from "../../wireguard/wireguard-manager.ts";
import type { Machine } from "../types/machine.ts";

export const createMachine = (id: MachineId, config: MachineConfig, database: DatabaseManager, logger: FastifyBaseLogger): Machine => {
  const docker = config.docker ? new DockerManager(id, config.docker.dockerHost) : null;

  if (config.wireguard && !docker) {
    throw new Error(`[Machines] ${id} : la source WireGuard a besoin de la source Docker sur la même machine`);
  }
  if (config.probeContainer && !docker) {
    throw new Error(`[Machines] ${id} : la sonde ${config.probeContainer} a besoin de la source Docker sur la même machine`);
  }
  const files = new FilesManager(config.probeContainer && docker ? { docker, container: config.probeContainer } : null);

  return {
    id,
    definition: MACHINES[id],
    docker,
    host: config.host ? new HostManager(config.host, files) : null,
    wireguard: config.wireguard && docker ? new WireGuardManager(id, docker, database, config.wireguard, logger.child({ machine: id, source: "wireguard" })) : null,
    backup: config.backup ? new BackupManager(config.backup, files) : null,
    moonraker: config.moonraker ? new MoonrakerManager(config.moonraker) : null,
  };
};
