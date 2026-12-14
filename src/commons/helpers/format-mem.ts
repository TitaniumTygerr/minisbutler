import { round } from "./round.ts";

export const formatMem = (megabytes: number): string => 
  megabytes >= 1024 ? `${round(megabytes / 1024)} Go` : `${Math.round(megabytes)} Mo`;
