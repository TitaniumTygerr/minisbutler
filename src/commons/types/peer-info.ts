export interface PeerInfo {
  name: string;
  publicKey: string;
  connected: boolean;
  lastHandshake: Date | null;
}
