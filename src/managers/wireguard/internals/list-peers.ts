import type { PeerInfo } from "../../../commons/types/peer-info.ts";
import type { WireGuardState } from "../types/wireguard-state.ts";
import { peerLabel } from "./peer-label.ts";

export const listPeers = (state: WireGuardState): PeerInfo[] => {
  // Pas de ligne pour un handshake seulement enregistré : un peer retiré de la config WireGuard reste en base.
  const publicKeys = new Set([...state.peerNames.keys(), ...state.seenHandshakes.keys()]);

  return [...publicKeys]
    .map((publicKey) => {
      const timestamp = Math.max(state.seenHandshakes.get(publicKey) ?? 0, state.restoredHandshakes.get(publicKey) ?? 0);
      return {
        name: peerLabel(state, publicKey),
        publicKey,
        connected: state.connectedPeers.has(publicKey),
        lastHandshake: timestamp > 0 ? new Date(timestamp * 1000) : null,
      };
    })
    .sort((a, b) => a.name.localeCompare(b.name, "fr"));
};
