import { TEMPERATURE_THRESHOLDS } from "../levels-dictionary.ts";
import type { Level } from "../types/level.ts";

export const temperatureLevel = (celsius: number): Level => {
  if (celsius >= TEMPERATURE_THRESHOLDS.danger) return "danger";
  if (celsius >= TEMPERATURE_THRESHOLDS.warn) return "warn";
  return "ok";
};
