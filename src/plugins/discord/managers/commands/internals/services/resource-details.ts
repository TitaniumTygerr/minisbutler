import { formatMem } from "../../../../../../commons/helpers/format-mem.ts";
import type { ResourceUsage } from "../../../../../../commons/types/resource-usage.ts";

export const resourceDetails = (usage: ResourceUsage | null, withMemPercent: boolean): string => {
  if (!usage) return "❌ stats indisponibles";
  const memPercent = withMemPercent ? ` (${usage.memPercent}%)` : "";
  return `CPU \`${usage.cpuPercent}%\` · RAM \`${formatMem(usage.memUsageMB)}\`${memPercent}`;
};
