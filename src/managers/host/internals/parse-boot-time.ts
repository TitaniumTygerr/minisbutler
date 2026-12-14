export const parseBootTime = (procStat: string): Date | null => {
  const match = /^btime (\d+)$/m.exec(procStat);
  return match?.[1] ? new Date(Number(match[1]) * 1000) : null;
};
