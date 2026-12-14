import type { Kysely } from "kysely";
import { isDefined } from "../../../commons/helpers/is-defined.ts";
import type { StoredEvent } from "../../../dictionaries/events/types/butler-event.ts";
import type { EventKind } from "../../../dictionaries/events/types/event-kind.ts";
import type { Database } from "../../database/types/database.ts";
import { rowToEvent } from "./row-to-event.ts";

export interface ListEventsOptions {
  limit: number;
  kind?: EventKind;
  machine?: string;
}

export const listEvents = async (db: Kysely<Database>, options: ListEventsOptions): Promise<StoredEvent[]> => {
  let query = db.selectFrom("events").selectAll().orderBy("created_at", "desc").orderBy("id", "desc").limit(options.limit);
  if (options.kind) query = query.where("kind", "=", options.kind);
  if (options.machine) query = query.where("machine", "=", options.machine);

  const rows = await query.execute();
  return rows.map(rowToEvent).filter(isDefined);
};
