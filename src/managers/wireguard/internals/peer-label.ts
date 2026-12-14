import type { WireGuardState } from "../types/wireguard-state.ts";

export const peerLabel = (state: WireGuardState, publicKey: string): string =>
  state.peerNames.get(publicKey) ?? `clé inconnue ${publicKey.slice(0, 10)}…`;
