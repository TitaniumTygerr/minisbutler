import type { ServiceStatus } from "../../../../../../commons/types/service-status.ts";
import { groupByCategory } from "../../../../../../dictionaries/service-categories/derived/group-by-category.ts";
import { CATEGORY_LABELS } from "../../../../../../dictionaries/service-categories/service-categories-dictionary.ts";
import { fitDiscordContent } from "../../../../helpers/fit-discord-content.ts";
import { serviceLine } from "./service-line.ts";

export const buildServicesMessage = <T extends ServiceStatus>(
  header: string[],
  services: T[],
  details: (service: T) => string | null = () => null,
): string => {
  const sections = groupByCategory(services, (service) => service.definition.category).map(({ category, items }) => {
    const lines = items.map((service) => serviceLine(service, details(service)));
    const detailed = lines.flatMap((line) => (line.kind === "detailed" ? [line.text] : []));
    const stopped = lines.flatMap((line) => (line.kind === "stopped" ? [line.label] : []));
    return [
      `### ${CATEGORY_LABELS[category]}`,
      ...detailed,
      ...(stopped.length > 0 ? [`-# ⚫ Arrêtés : ${stopped.join(", ")}`] : []),
    ].join("\n");
  });

  return fitDiscordContent([header.join("\n"), ...sections].join("\n"));
};
