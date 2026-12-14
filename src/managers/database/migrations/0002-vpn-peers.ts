import type { Kysely } from "kysely";
import { sql } from "kysely";
import type { Migration } from "kysely/migration";

export const vpnPeers: Migration = {
  up: async (db: Kysely<any>): Promise<void> => {
    await db.schema
      .createTable("vpn_peers")
      .addColumn("machine", "varchar(32)", (col) => col.notNull())
      // Une clé WireGuard est en base64 : la casse compte.
      .addColumn("public_key", sql`varchar(44) CHARACTER SET ascii COLLATE ascii_bin`, (col) => col.notNull())
      .addColumn("last_handshake_at", "datetime", (col) => col.notNull())
      .addPrimaryKeyConstraint("vpn_peers_pk", ["machine", "public_key"])
      .execute();
  },

  down: async (db: Kysely<any>): Promise<void> => {
    await db.schema.dropTable("vpn_peers").execute();
  },
};
