import type { Kysely } from "kysely";
import type { Migration } from "kysely/migration";

const VPN_EVENT_KINDS = ["vpn.peer-connected", "vpn.peer-disconnected"];

const moveVpnHistory = async (db: Kysely<any>, from: string, to: string): Promise<void> => {
  await db.updateTable("vpn_peers").set({ machine: to }).where("machine", "=", from).execute();
  await db.updateTable("events").set({ machine: to }).where("machine", "=", from).where("kind", "in", VPN_EVENT_KINDS).execute();
};

export const vpnOnMiniGate: Migration = {
  up: (db: Kysely<any>) => moveVpnHistory(db, "minilab", "minigate"),
  down: (db: Kysely<any>) => moveVpnHistory(db, "minigate", "minilab"),
};
