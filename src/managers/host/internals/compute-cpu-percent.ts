import { round } from "../../../commons/helpers/round.ts";

const IDLE = 3;
const IOWAIT = 4;

export const computeCpuPercent = (before: number[], after: number[]): number => {
  const total = (times: number[]) => times.reduce((sum, value) => sum + value, 0);
  const idle = (times: number[]) => (times[IDLE] ?? 0) + (times[IOWAIT] ?? 0);

  const totalDelta = total(after) - total(before);
  const idleDelta = idle(after) - idle(before);
  if (totalDelta <= 0) return 0;
  return round(((totalDelta - idleDelta) / totalDelta) * 100);
};
