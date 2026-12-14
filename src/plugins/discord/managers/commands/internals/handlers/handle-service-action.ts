import { UserFacingError } from "../../../../../../commons/errors/user-facing-error.ts";
import type { ServiceAction } from "../../../../../../commons/types/service-action.ts";
import { ACTION_VERBS } from "../../../../../../dictionaries/service-actions/service-actions-dictionary.ts";
import { SERVICE_OPTION } from "../../../../dictionaries/command/command-dictionary.ts";
import type { CommandHandler } from "../../types/command-handler.ts";
import { parseServiceChoiceValue } from "../service-choices/service-choice.ts";
import { discordActor } from "./discord-actor.ts";

export const handleServiceAction =
  (action: ServiceAction): CommandHandler =>
  async (interaction, { core }) => {
    const ref = parseServiceChoiceValue(interaction.options.getString(SERVICE_OPTION, true));
    if (!ref) throw new UserFacingError("Service inconnu : choisis-le dans la liste proposée.");

    const service = await core.machines.controlService(ref.machine, ref.service, action, discordActor(interaction.user));
    const { emoji, label } = service.definition;
    return [{ content: `${emoji} **${label}** ${ACTION_VERBS[action]} avec succès.` }];
  };
