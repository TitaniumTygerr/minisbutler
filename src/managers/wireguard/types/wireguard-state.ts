export interface WireGuardState {
  peerNames: Map<string, string>;
  connectedPeers: Set<string>;
  seenHandshakes: Map<string, number>;
  restoredHandshakes: Map<string, number>;
}
