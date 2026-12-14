export interface Handshake {
  publicKey: string;
  timestamp: number;
}

export const parseHandshakes = (output: string): Handshake[] => {
  const handshakes: Handshake[] = [];
  for (const line of output.split("\n")) {
    const [publicKey, rawTimestamp] = line.trim().split(/\s+/);
    const timestamp = Number(rawTimestamp);
    if (publicKey && Number.isInteger(timestamp) && timestamp > 0) handshakes.push({ publicKey, timestamp });
  }
  return handshakes;
};
