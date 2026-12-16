export const parseCpuCount = (procStat: string): number => procStat.split("\n").filter((line) => /^cpu\d+ /.test(line)).length;
