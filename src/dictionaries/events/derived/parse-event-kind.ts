import { EventKind } from "../types/event-kind.ts";

const EVENT_KINDS = new Set<string>(Object.values(EventKind));

export const parseEventKind = (value: string): EventKind | null =>
  EVENT_KINDS.has(value) ? (value as EventKind) : null;
