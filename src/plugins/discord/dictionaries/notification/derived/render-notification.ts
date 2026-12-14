import type { AnyButlerEvent } from "../../../../../dictionaries/events/types/butler-event.ts";
import { NOTIFICATIONS } from "../notification-dictionary.ts";

export const renderNotification = (event: AnyButlerEvent): string => {
  const render = NOTIFICATIONS[event.kind] as (event: AnyButlerEvent) => string;
  return render(event);
};
