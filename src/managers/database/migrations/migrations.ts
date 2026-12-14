import type { Migration } from "kysely/migration";
import { initialSchema } from "./0001-initial-schema.ts";
import { vpnPeers } from "./0002-vpn-peers.ts";

export const MIGRATIONS: Record<string, Migration> = {
  "0001-initial-schema": initialSchema,
  "0002-vpn-peers": vpnPeers,
};
