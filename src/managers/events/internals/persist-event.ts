import type { Kysely } from "kysely";
import type { AnyButlerEvent } from "../../../dictionaries/events/types/butler-event.ts";
import type { Database } from "../../database/types/database.ts";

export const persistEvent = async (db: Kysely<Database>, event: AnyButlerEvent): Promise<number> => {
  const result = await db
    .insertInto("events")
    .values({
      kind: event.kind,
      machine: event.machine,
      subject: event.subject,
      payload: JSON.stringify(event.payload),
      created_at: event.at,
    })
    .executeTakeFirstOrThrow();
  return Number(result.insertId);
};
