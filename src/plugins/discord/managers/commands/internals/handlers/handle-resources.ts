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
    machines.map(async ({ id, definition, host }) => {
      const temperature = host ? await host.getTemperature().catch(() => null) : null;
      const header = [`## 📈 Ressources — ${definition.emoji} ${definition.label}`, ...(host ? [temperatureText(temperature)] : [])];
      try {
        const services = await core.machines.getServices(id);
        return { content: buildServicesMessage(header, services, (service) => resourceDetails(service.usage, true)) };
      } catch (err) {
        return { content: [...header, dockerUnreachableText(err)].join("\n") };
      }
    }),
  );
};
