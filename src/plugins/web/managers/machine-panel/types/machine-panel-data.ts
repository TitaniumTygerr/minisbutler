import type { PeerInfo } from "../../../../../commons/types/peer-info.ts";
import type { Machine } from "../../../../../managers/machines/types/machine.ts";
import type { MachineSnapshot } from "../../../../../managers/machines/types/machine-snapshot.ts";

export interface MachinePanelData {
  machine: Machine;
  snapshot: MachineSnapshot;
  printerPeer: PeerInfo | null;
  peers: PeerInfo[] | null;
  canControl: boolean;
  actionError: string | null;
}
