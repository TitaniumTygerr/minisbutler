import { SourceKind } from "../../../../../../dictionaries/machines/types/source-kind.ts";
import type { CommandHandler } from "../../types/command-handler.ts";
import { machinesWith } from "../machines-with.ts";
import { buildServicesMessage } from "../services/build-services-message.ts";
import { dockerUnreachableText } from "../services/docker-unreachable-text.ts";

export const handleStatus: CommandHandler = async (_interaction, { core }) => {
  const machines = machinesWith(core, SourceKind.Docker);
  if (machines.length === 0) return [{ content: "➖ Aucune machine n'a de services Docker." }];

  return Promise.all(
    machines.map(async ({ definition, docker }) => {
      const header = `## 📊 Statut — ${definition.emoji} ${definition.label}`;
      try {
        return { content: buildServicesMessage([header], await docker.listServices()) };
      } catch (err) {
        return { content: `${header}\n${dockerUnreachableText(err)}` };
      }
    }),
  );
};
