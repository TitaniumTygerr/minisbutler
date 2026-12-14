import type { PeerInfo } from "../../../../../../commons/types/peer-info.ts";
import type { Core } from "../../../../../../core/types/core.ts";
import type { MoonrakerManager } from "../../../../../../managers/moonraker/moonraker-manager.ts";

export const findPrinterPeer = (core: Core, moonraker: MoonrakerManager): PeerInfo | null | undefined => {
  const name = moonraker.vpnPeer;
  return name === null ? undefined : core.machines.findVpnPeer(name);
};
