import type { StoredEvent } from "../../../../../dictionaries/events/types/butler-event.ts";
import { EVENTS } from "../../../../../dictionaries/events/events-dictionary.ts";
import { describeEvent } from "../../../dictionaries/journal/derived/describe-event.ts";
import { formatShortDateTime } from "../../../helpers/format-short-date-time.ts";

export const EventsList = ({ events }: { events: StoredEvent[] }) => {
  if (events.length === 0) return <p class="empty">Rien à signaler pour l'instant.</p>;
  return (
    <ol class="events">
      {events.map((event) => (
        <li key={event.id ?? `${event.kind}-${event.at.getTime()}`} class={`event event-${EVENTS[event.kind].severity}`}>
          <time datetime={event.at.toISOString()}>{formatShortDateTime(event.at)}</time>
          <span>{describeEvent(event)}</span>
        </li>
      ))}
    </ol>
  );
};
