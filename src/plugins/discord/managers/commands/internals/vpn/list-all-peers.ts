import type { PeerInfo } from "../../../../../../commons/types/peer-info.ts";
import type { Core } from "../../../../../../core/types/core.ts";
import { SourceKind } from "../../../../../../dictionaries/machines/types/source-kind.ts";
import { machinesWith } from "../machines-with.ts";

export const listAllPeers = (core: Core): PeerInfo[] =>
  machinesWith(core, SourceKind.WireGuard).flatMap((machine) => machine.wireguard.getPeers());
