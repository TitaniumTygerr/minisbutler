import { SeriesResolution } from "../types/series.ts";
import { RAW_MAX_SPAN_MS, RAW_RETENTION_MS } from "./retention.ts";

export const chooseResolution = (from: Date, to: Date, now: Date): SeriesResolution => {
  const isRecent = from.getTime() >= now.getTime() - RAW_RETENTION_MS;
  const isShort = to.getTime() - from.getTime() <= RAW_MAX_SPAN_MS;
  return isRecent && isShort ? SeriesResolution.Raw : SeriesResolution.FiveMinutes;
};
