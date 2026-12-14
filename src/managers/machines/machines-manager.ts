import type { FastifyBaseLogger } from "fastify";
import { UserFacingError } from "../../commons/errors/user-facing-error.ts";
import type { Actor } from "../../commons/types/actor.ts";
import type { PeerInfo } from "../../commons/types/peer-info.ts";
import type { ServiceAction } from "../../commons/types/service-action.ts";
import type { ServiceOverview } from "../../commons/types/service-overview.ts";
import type { ServiceStatus } from "../../commons/types/service-status.ts";
import type { Config } from "../../core/config/types/config.ts";
import type { DatabaseManager } from "../database/database-manager.ts";
import { createEvent } from "../../dictionaries/events/derived/create-event.ts";
import { EventKind } from "../../dictionaries/events/types/event-kind.ts";
import { parseMachineId } from "../../dictionaries/machines/derived/parse-machine-id.ts";
import type { MachineId } from "../../dictionaries/machines/types/machine-id.ts";
import type { EventsManager } from "../events/events-manager.ts";
import { checkActionAllowed } from "./internals/check-action-allowed.ts";
import { createMachine } from "./internals/create-machine.ts";
import { withResourceUsage } from "./internals/with-resource-usage.ts";
import type { Machine } from "./types/machine.ts";

export class MachinesManager {
  private readonly machines: Machine[];
  private readonly events: EventsManager;

  constructor(config: Config, database: DatabaseManager, events: EventsManager, logger: FastifyBaseLogger) {
    this.events = events;
    this.machines = Object.entries(config.machines).map(([id, machineConfig]) =>
      createMachine(id as MachineId, machineConfig, database, logger),
    );
  }

  list = (): Machine[] => this.machines;

  find = (id: string): Machine | null => {
    const machineId = parseMachineId(id);
    return this.machines.find((machine) => machine.id === machineId) ?? null;
  };

  get = (id: string): Machine => {
    const machine = this.find(id);
    if (!machine) throw new UserFacingError(`Machine inconnue : ${id}`, 404);
    return machine;
  };

  getServices = async (id: string): Promise<ServiceOverview[]> => {
    const { docker } = this.get(id);
    if (!docker) return [];
    return withResourceUsage(docker, await docker.listServices());
  };

  findVpnPeer = (name: string): PeerInfo | null => {
    for (const machine of this.machines) {
      const peer = machine.wireguard?.getPeers().find((p) => p.name === name);
      if (peer) return peer;
    }
    return null;
  };

  controlService = async (machineId: string, serviceId: string, action: ServiceAction, actor: Actor): Promise<ServiceStatus> => {
    const machine = this.get(machineId);
    const service = await this.findService(machineId, serviceId);
    checkActionAllowed(service, action);

    await machine.docker!.control(service.definition.containerName, action);

    const { label, emoji } = service.definition;
    await this.events.emit(createEvent(EventKind.ServiceControlled, machine.id, serviceId, { label, emoji, action, actor }));

    return this.findService(machineId, serviceId);
  };

  private findService = async (machineId: string, serviceId: string): Promise<ServiceStatus> => {
    const machine = this.get(machineId);
    const services = (await machine.docker?.listServices()) ?? [];
    const service = services.find((s) => s.definition.id === serviceId);
    if (!service) throw new UserFacingError(`Service inconnu sur ${machine.definition.label} : ${serviceId}`, 404);
    return service;
  };
}
