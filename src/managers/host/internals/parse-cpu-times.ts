export const parseCpuTimes = (procStat: string): number[] | null => {
  const line = procStat.split("\n").find((l) => l.startsWith("cpu "));
  if (!line) return null;
  return line.trim().split(/\s+/).slice(1).map(Number);
};
