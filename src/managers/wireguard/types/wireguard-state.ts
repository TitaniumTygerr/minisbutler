export interface WireGuardState {
  peerNames: Map<string, string>;
  connectedPeers: Set<string>;
  seenHandshakes: Map<string, number>;
  /** Clé publique → dernier handshake enregistré en base : WireGuard oublie tout en redémarrant. */
  restoredHandshakes: Map<string, number>;
}
