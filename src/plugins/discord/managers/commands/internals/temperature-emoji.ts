import { temperatureLevel } from "../../../../../dictionaries/levels/derived/temperature-level.ts";
import type { Level } from "../../../../../dictionaries/levels/types/level.ts";

const LEVEL_EMOJIS: Record<Level, string> = {
  ok: "🟢",
  warn: "🟡",
  danger: "🔴",
};

export const temperatureEmoji = (celsius: number): string => LEVEL_EMOJIS[temperatureLevel(celsius)];
