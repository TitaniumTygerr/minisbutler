import type { DiskUsage } from "../../../../../../commons/types/disk-usage.ts";

export const storageText = (disks: DiskUsage[]): string | null => {
  if (disks.length === 0) return null;
  const parts = disks.map((disk) => `${disk.label} \`${Math.round(disk.usedGB)}/${Math.round(disk.totalGB)} Go\``);
  return `💾 ${parts.join(" · ")}`;
};
