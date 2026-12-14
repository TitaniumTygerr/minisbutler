import type { MachineId } from "../../machines/types/machine-id.ts";
import type { EventKind } from "./event-kind.ts";
import type { EventPayloads } from "./event-payloads.ts";

export interface ButlerEvent<K extends EventKind = EventKind> {
  kind: K;
  machine: MachineId | null;
  subject: string;
  at: Date;
  payload: EventPayloads[K];
}

export type AnyButlerEvent = { [K in EventKind]: ButlerEvent<K> }[EventKind];

export type StoredEvent = AnyButlerEvent & { id: number | null };
