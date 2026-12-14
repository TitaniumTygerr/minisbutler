import type { StoredEvent } from "../../../dictionaries/events/types/butler-event.ts";

export type EventListener = (event: StoredEvent) => void | Promise<void>;
