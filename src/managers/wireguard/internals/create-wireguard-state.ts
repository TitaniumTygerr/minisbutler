import type { WireGuardState } from "../types/wireguard-state.ts";

export const createWireGuardState = (): WireGuardState =>
  ({ peerNames: new Map(), connectedPeers: new Set(), seenHandshakes: new Map(), restoredHandshakes: new Map() });
