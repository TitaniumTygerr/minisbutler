import type { Kysely } from "kysely";
import { sql } from "kysely";
import type { MachineId } from "../../../dictionaries/machines/types/machine-id.ts";
import type { Database } from "../../database/types/database.ts";
import type { Handshake } from "./parse-handshakes.ts";

export const upsertHandshakes = async (db: Kysely<Database>, machine: MachineId, handshakes: Handshake[]): Promise<void> => {
  if (handshakes.length === 0) return;
  await db
    .insertInto("vpn_peers")
    .values(
      handshakes.map(({ publicKey, timestamp }) => ({
        machine,
        public_key: publicKey,
        last_handshake_at: new Date(timestamp * 1000),
      })),
    )
    .onDuplicateKeyUpdate({ last_handshake_at: sql<Date>`VALUES(last_handshake_at)` })
    .execute();
};
