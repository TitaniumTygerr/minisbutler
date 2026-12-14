import { round } from "./round.ts";

export const bytesToGb = (bytes: number): number => round(bytes / 1024 ** 3);
