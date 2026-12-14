import { temperatureLevel } from "../../../../../../dictionaries/levels/derived/temperature-level.ts";
import { temperatureEmoji } from "../temperature-emoji.ts";

export const temperatureText = (celsius: number | null): string => {
  if (celsius === null) return "🌡️ ❌";
  const text = `🌡️ ${Math.round(celsius)}°C`;
  return temperatureLevel(celsius) === "ok" ? text : `${text} ${temperatureEmoji(celsius)}`;
};
