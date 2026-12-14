import { round } from "../../../../../../commons/helpers/round.ts";
import type { HostResources } from "../../../../../../commons/types/host-resources.ts";

export const hostText = (resources: HostResources | null): string => {
  if (!resources) return "🖥️ ❌";
  const usedGB = round(resources.memUsedMB / 1024);
  const totalGB = round(resources.memTotalMB / 1024);
  return `🖥️ CPU \`${resources.cpuPercent}%\` · RAM \`${usedGB}/${totalGB} Go\``;
};
