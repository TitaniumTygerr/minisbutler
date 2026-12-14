import type { MachineId } from "../../machines/types/machine-id.ts";
import type { ButlerEvent } from "../types/butler-event.ts";
import type { EventKind } from "../types/event-kind.ts";
import type { EventPayloads } from "../types/event-payloads.ts";

export const createEvent = <K extends EventKind>(
  kind: K,
  machine: MachineId | null,
  subject: string,
  payload: EventPayloads[K],
  at: Date = new Date(),
): ButlerEvent<K> => ({ kind, machine, subject, at, payload });
