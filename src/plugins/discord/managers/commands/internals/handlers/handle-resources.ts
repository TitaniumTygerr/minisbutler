import { SourceKind } from "../../../../../../dictionaries/machines/types/source-kind.ts";
import type { CommandHandler } from "../../types/command-handler.ts";
import { temperatureText } from "../host/temperature-text.ts";
import { machinesWith } from "../machines-with.ts";
import { buildServicesMessage } from "../services/build-services-message.ts";
import { dockerUnreachableText } from "../services/docker-unreachable-text.ts";
import { resourceDetails } from "../services/resource-details.ts";

export const handleResources: CommandHandler = async (_interaction, { core }) => {
  const machines = machinesWith(core, SourceKind.Docker);
  if (machines.length === 0) return [{ content: "➖ Aucune machine n'a de services Docker." }];

  return Promise.all(
    machines.map(async ({ id, definition }) => {
      const snapshot = await core.machines.getSnapshot(id);
      const services = snapshot.services!;
      const header = [
        `## 📈 Ressources — ${definition.emoji} ${definition.label}`,
        ...(snapshot.host ? [temperatureText(snapshot.host.temperatureC)] : []),
      ];
      if ("error" in services) return { content: [...header, dockerUnreachableText(services.error)].join("\n") };
      return { content: buildServicesMessage(header, services.list, (service) => resourceDetails(service.usage, true)) };
    }),
  );
};
