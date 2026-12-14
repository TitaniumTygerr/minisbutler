import { PERCENT_THRESHOLDS } from "../levels-dictionary.ts";
import type { Level } from "../types/level.ts";

export const percentLevel = (percent: number): Level => {
  if (percent >= PERCENT_THRESHOLDS.danger) return "danger";
  if (percent >= PERCENT_THRESHOLDS.warn) return "warn";
  return "ok";
};
