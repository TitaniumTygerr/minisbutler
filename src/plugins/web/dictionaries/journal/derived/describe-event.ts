import type { AnyButlerEvent } from "../../../../../dictionaries/events/types/butler-event.ts";
import { JOURNAL } from "../journal-dictionary.ts";

export const describeEvent = (event: AnyButlerEvent): string => {
  const describe = JOURNAL[event.kind] as (event: AnyButlerEvent) => string;
  return describe(event);
};
