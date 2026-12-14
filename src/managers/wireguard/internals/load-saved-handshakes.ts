import type { Kysely } from "kysely";
import type { MachineId } from "../../../dictionaries/machines/types/machine-id.ts";
import type { Database } from "../../database/types/database.ts";

export const loadSavedHandshakes = async (db: Kysely<Database>, machine: MachineId): Promise<Map<string, number>> => {
  const rows = await db.selectFrom("vpn_peers").select(["public_key", "last_handshake_at"]).where("machine", "=", machine).execute();
  return new Map(rows.map((row) => [row.public_key, Math.floor(row.last_handshake_at.getTime() / 1000)]));
};
