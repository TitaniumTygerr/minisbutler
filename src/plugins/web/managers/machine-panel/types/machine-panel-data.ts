import type { HostOverview } from "../../../../../commons/types/host-overview.ts";
import type { PeerInfo } from "../../../../../commons/types/peer-info.ts";
import type { PrinterOverview } from "../../../../../commons/types/printer-overview.ts";
import type { ServiceOverview } from "../../../../../commons/types/service-overview.ts";
import type { Machine } from "../../../../../managers/machines/types/machine.ts";

export interface MachinePanelData {
  machine: Machine;
  loadedAt: Date;
  host: HostOverview | null;
  services: ServiceOverview[] | null;
  servicesError: string | null;
  printer: PrinterOverview | null;
  printerPeer: PeerInfo | null;
  peers: PeerInfo[] | null;
  canControl: boolean;
  actionError: string | null;
}
