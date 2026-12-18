import { bytesToGb } from "../../../commons/helpers/bytes-to-gb.ts";
import { round } from "../../../commons/helpers/round.ts";
import type { DiskUsage } from "../../../commons/types/disk-usage.ts";
import type { DiskConfig } from "../../../core/config/types/config.ts";
import type { FilesManager } from "../../files/files-manager.ts";

/** Comme `df` : les blocs réservés à root ne sont ni utilisés ni disponibles. */
export const readDiskUsage = async (disk: DiskConfig, files: FilesManager): Promise<DiskUsage> => {
  const stats = await files.statfs(disk.path);
  const usedBytes = (stats.blocks - stats.bfree) * stats.bsize;
  const availableBytes = stats.bavail * stats.bsize;
  const usable = usedBytes + availableBytes;

  return {
    id: disk.id,
    label: disk.label,
    usedGB: bytesToGb(usedBytes),
    totalGB: bytesToGb(stats.blocks * stats.bsize),
    percent: usable > 0 ? round((usedBytes / usable) * 100) : 0,
  };
};
