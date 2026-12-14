import type { Handshake } from "./parse-handshakes.ts";

export const changedHandshakes = (before: Map<string, number>, after: Map<string, number>): Handshake[] =>
  [...after]
    .filter(([publicKey, timestamp]) => before.get(publicKey) !== timestamp)
    .map(([publicKey, timestamp]) => ({ publicKey, timestamp }));
