import type { ApplicationCommandOptionChoiceData } from "discord.js";
import type { ServiceAction } from "../../../../../../commons/types/service-action.ts";
import type { Core } from "../../../../../../core/types/core.ts";
import { SourceKind } from "../../../../../../dictionaries/machines/types/source-kind.ts";
import { machinesWith } from "../machines-with.ts";
import { isRelevantFor } from "./is-relevant-for.ts";
import { toServiceChoiceValue } from "./service-choice.ts";

const DISCORD_MAX_CHOICES = 25;
const DISCORD_MAX_CHOICE_NAME_LENGTH = 100;

export const listServiceChoices = async (
  core: Core,
  action: ServiceAction,
  typed: string,
): Promise<ApplicationCommandOptionChoiceData<string>[]> => {
  const machines = machinesWith(core, SourceKind.Docker);
  const query = typed.trim().toLowerCase();

  const perMachine = await Promise.all(
    machines.map(async ({ id, definition }) => {
      const { services } = await core.machines.getSnapshot(id);
      const list = services && "list" in services ? services.list : [];
      return list
        .filter((service) => service.definition.controllable && isRelevantFor(service, action))
        .map((service) => ({
          name: `${service.definition.emoji} ${service.definition.label}${machines.length > 1 ? ` — ${definition.label}` : ""}`.slice(
            0,
            DISCORD_MAX_CHOICE_NAME_LENGTH,
          ),
          value: toServiceChoiceValue(id, service.definition.id),
        }));
    }),
  );

  return perMachine
    .flat()
    .filter((choice) => query === "" || choice.name.toLowerCase().includes(query) || choice.value.includes(query))
    .sort((a, b) => a.name.localeCompare(b.name, "fr"))
    .slice(0, DISCORD_MAX_CHOICES);
};
