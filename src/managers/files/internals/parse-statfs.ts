import type { FsStats } from "../types/fs-stats.ts";

export const STATFS_FORMAT = "%S %b %f %a";

export const parseStatfs = (output: string): FsStats => {
  const values = output.trim().split(" ").map(Number);
  if (values.length !== 4 || values.some(Number.isNaN)) throw new Error(`Sortie de stat -f inattendue : ${output.trim()}`);
  const [bsize = 0, blocks = 0, bfree = 0, bavail = 0] = values;
  return { bsize, blocks, bfree, bavail };
};
