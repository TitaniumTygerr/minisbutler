import { SourceKind } from "../../../../../../dictionaries/machines/types/source-kind.ts";
import type { CommandHandler } from "../../types/command-handler.ts";
import { machinesWith } from "../machines-with.ts";
import { buildServicesMessage } from "../services/build-services-message.ts";
import { dockerUnreachableText } from "../services/docker-unreachable-text.ts";

export const handleStatus: CommandHandler = async (_interaction, { core }) => {
  const machines = machinesWith(core, SourceKind.Docker);
  if (machines.length === 0) return [{ content: "➖ Aucune machine n'a de services Docker." }];

  return Promise.all(
    machines.map(async ({ id, definition }) => {
      const header = `## 📊 Statut — ${definition.emoji} ${definition.label}`;
      const services = (await core.machines.getSnapshot(id)).services!;
      if ("error" in services) return { content: `${header}\n${dockerUnreachableText(services.error)}` };
      return { content: buildServicesMessage([header], services.list) };
    }),
  );
};
