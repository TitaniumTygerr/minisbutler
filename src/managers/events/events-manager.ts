import { EventEmitter } from "node:events";
import type { FastifyBaseLogger } from "fastify";
import type { AnyButlerEvent, StoredEvent } from "../../dictionaries/events/types/butler-event.ts";
import type { DatabaseManager } from "../database/database-manager.ts";
import type { ListEventsOptions } from "./internals/list-events.ts";
import { listEvents } from "./internals/list-events.ts";
import { persistEvent } from "./internals/persist-event.ts";
import { purgeEvents } from "./internals/purge-events.ts";
import type { EventListener } from "./types/event-listener.ts";

const EVENT = "event";

export class EventsManager {
  private readonly emitter = new EventEmitter();
  private readonly database: DatabaseManager;
  private readonly logger: FastifyBaseLogger;

  constructor(database: DatabaseManager, logger: FastifyBaseLogger) {
    this.database = database;
    this.logger = logger;
  }

  emit = async (event: AnyButlerEvent): Promise<void> => {
    let id: number | null = null;
    try {
      id = await persistEvent(this.database.db, event);
    } catch (err) {
      this.logger.error({ err }, `Impossible d'enregistrer l'événement ${event.kind}`);
    }
    this.emitter.emit(EVENT, { ...event, id });
  };

  /** Renvoie la fonction de désabonnement. */
  subscribe = (listener: EventListener): () => void => {
    const safeListener = (event: StoredEvent): void => {
      try {
        const result = listener(event);
        if (result instanceof Promise) result.catch((err: unknown) => this.logError(err, event));
      } catch (err) {
        this.logError(err, event);
      }
    };
    this.emitter.on(EVENT, safeListener);
    return () => this.emitter.off(EVENT, safeListener);
  };

  list = (options: ListEventsOptions): Promise<StoredEvent[]> => listEvents(this.database.db, options);

  purge = (olderThan: Date): Promise<void> => purgeEvents(this.database.db, olderThan);

  private logError = (err: unknown, event: StoredEvent): void => {
    this.logger.error({ err }, `Un abonné a échoué sur l'événement ${event.kind}`);
  };
}
