import type { PeerChange } from "../types/peer-change.ts";
import type { WireGuardState } from "../types/wireguard-state.ts";
import type { Handshake } from "./parse-handshakes.ts";
import { peerLabel } from "./peer-label.ts";

const PEER_TIMEOUT_SECONDS = 300;

/** Comme en v1 et v2, le dernier handshake vu n'est pas mis à jour à la déconnexion. */
export const diffHandshakes = (
  state: WireGuardState,
  handshakes: Handshake[],
  nowSeconds: number,
): { state: WireGuardState; changes: PeerChange[] } => {
  const next: WireGuardState = {
    peerNames: state.peerNames,
    connectedPeers: new Set(state.connectedPeers),
    seenHandshakes: new Map(state.seenHandshakes),
    restoredHandshakes: state.restoredHandshakes,
  };
  const changes: PeerChange[] = [];

  for (const { publicKey, timestamp } of handshakes) {
    const wasConnected = next.connectedPeers.has(publicKey);
    const isConnected = nowSeconds - timestamp < PEER_TIMEOUT_SECONDS;
    const change = { peer: peerLabel(state, publicKey), handshakeAt: new Date(timestamp * 1000) };

    if (isConnected && !wasConnected) {
      next.connectedPeers.add(publicKey);
      next.seenHandshakes.set(publicKey, timestamp);
      changes.push({ ...change, connected: true });
    } else if (!isConnected && wasConnected) {
      next.connectedPeers.delete(publicKey);
      changes.push({ ...change, connected: false });
    } else {
      next.seenHandshakes.set(publicKey, timestamp);
    }
  }

  return { state: next, changes };
};
