import type { Selectable } from "kysely";
import { parseEventKind } from "../../../dictionaries/events/derived/parse-event-kind.ts";
import type { StoredEvent } from "../../../dictionaries/events/types/butler-event.ts";
import { parseMachineId } from "../../../dictionaries/machines/derived/parse-machine-id.ts";
import type { EventsTable } from "../../database/types/database.ts";

export const rowToEvent = (row: Selectable<EventsTable>): StoredEvent | null => {
  const kind = parseEventKind(row.kind);
  if (kind === null) return null;

  return {
    id: row.id,
    kind,
    machine: row.machine === null ? null : parseMachineId(row.machine),
    subject: row.subject,
    at: row.created_at,
    payload: JSON.parse(row.payload),
  } as StoredEvent;
};
