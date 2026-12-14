import type { MachineDefinition } from "../../../dictionaries/machines/types/machine-definition.ts";
import type { MachineId } from "../../../dictionaries/machines/types/machine-id.ts";
import type { BackupManager } from "../../backup/backup-manager.ts";
import type { DockerManager } from "../../docker/docker-manager.ts";
import type { HostManager } from "../../host/host-manager.ts";
import type { MoonrakerManager } from "../../moonraker/moonraker-manager.ts";
import type { WireGuardManager } from "../../wireguard/wireguard-manager.ts";

export interface Machine {
  id: MachineId;
  definition: MachineDefinition;
  docker: DockerManager | null;
  host: HostManager | null;
  wireguard: WireGuardManager | null;
  backup: BackupManager | null;
  moonraker: MoonrakerManager | null;
}
