import { toErrorMessage } from "../../../../commons/helpers/to-error-message.ts";
import type { Core } from "../../../../core/types/core.ts";
import { roleHasPermission } from "../../../../dictionaries/permissions/derived/role-has-permission.ts";
import { Permission } from "../../../../dictionaries/permissions/types/permission.ts";
import type { RequestUser } from "../../auth/types/request-user.ts";
import type { MachinePanelData } from "./types/machine-panel-data.ts";

export class MachinePanelManager {
  private readonly core: Core;

  constructor(core: Core) {
    this.core = core;
  }

  load = async (machineId: string, user: RequestUser, actionError: string | null = null): Promise<MachinePanelData> => {
    const { core } = this;
    const machine = core.machines.get(machineId);
    const canSeeVpn = roleHasPermission(user.role, Permission.ViewVpn);

    const [host, services, printer] = await Promise.all([
      machine.host ? machine.host.getOverview() : Promise.resolve(null),
      machine.docker
        ? core.machines.getServices(machine.id).then(
            (list) => ({ list, error: null }),
            (err: unknown) => ({ list: null, error: toErrorMessage(err) }),
          )
        : Promise.resolve({ list: null, error: null }),
      machine.moonraker ? machine.moonraker.getOverview() : Promise.resolve(null),
    ]);

    const vpnPeer = machine.moonraker?.vpnPeer ?? null;

    return {
      machine,
      loadedAt: new Date(),
      host,
      services: services.list,
      servicesError: services.error,
      printer,
      printerPeer: vpnPeer && canSeeVpn ? core.machines.findVpnPeer(vpnPeer) : null,
      peers: machine.wireguard && canSeeVpn ? machine.wireguard.getPeers() : null,
      canControl: roleHasPermission(user.role, Permission.ControlServices),
      actionError,
    };
  };
}
