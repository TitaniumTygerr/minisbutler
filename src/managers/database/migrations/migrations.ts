import type { Migration } from "kysely/migration";
import { initialSchema } from "./0001-initial-schema.ts";
import { vpnPeers } from "./0002-vpn-peers.ts";
import { vpnOnMiniGate } from "./0003-vpn-on-minigate.ts";

export const MIGRATIONS: Record<string, Migration> = {
  "0001-initial-schema": initialSchema,
  "0002-vpn-peers": vpnPeers,
  "0003-vpn-on-minigate": vpnOnMiniGate,
};
