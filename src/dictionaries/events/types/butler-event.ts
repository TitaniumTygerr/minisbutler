import type { MachineId } from "../../machines/types/machine-id.ts";
import type { EventKind } from "./event-kind.ts";
import type { EventPayloads } from "./event-payloads.ts";

export interface ButlerEvent<K extends EventKind = EventKind> {
  kind: K;
  /** null : événement de MinisButler lui-même. */
  machine: MachineId | null;
  subject: string;
  at: Date;
  payload: EventPayloads[K];
}

export type AnyButlerEvent = { [K in EventKind]: ButlerEvent<K> }[EventKind];

/** id null : l'événement n'a pas pu être enregistré. */
export type StoredEvent = AnyButlerEvent & { id: number | null };
