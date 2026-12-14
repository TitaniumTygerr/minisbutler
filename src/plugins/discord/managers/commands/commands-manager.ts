import type { AutocompleteInteraction, ChatInputCommandInteraction } from "discord.js";
import { MessageFlags } from "discord.js";
import { UserFacingError } from "../../../../commons/errors/user-facing-error.ts";
import { Permission } from "../../../../dictionaries/permissions/types/permission.ts";
import { COMMAND_DEFINITIONS } from "../../dictionaries/command/command-dictionary.ts";
import { parseCommandName } from "../../dictionaries/command/derived/parse-command-name.ts";
import type { DiscordContext } from "../../types/discord-context.ts";
import { COMMAND_HANDLERS } from "./internals/handlers/command-handlers.ts";
import { sendReplies } from "./internals/send-replies.ts";
import { listServiceChoices } from "./internals/service-choices/list-service-choices.ts";

const GENERIC_ERROR = "❌ Une erreur est survenue lors de l'exécution de la commande.";
const ACCESS_DENIED = "⛔ Tu n'as pas accès à cette commande.";

export class CommandsManager {
  private readonly context: DiscordContext;

  constructor(context: DiscordContext) {
    this.context = context;
  }

  handle = async (interaction: ChatInputCommandInteraction): Promise<void> => {
    const { core, logger } = this.context;
    const name = parseCommandName(interaction.commandName);
    if (!name) return;

    try {
      await interaction.deferReply({ flags: MessageFlags.Ephemeral });

      if (!(await core.users.hasPermission(interaction.user.id, COMMAND_DEFINITIONS[name].permission))) {
        await interaction.editReply(ACCESS_DENIED);
        return;
      }

      await sendReplies(interaction, await COMMAND_HANDLERS[name](interaction, this.context));
    } catch (err) {
      if (!(err instanceof UserFacingError)) {
        logger.error({ err, command: name, user: interaction.user.id }, "La commande /%s a échoué", name);
      }
      const message = err instanceof UserFacingError ? `❌ ${err.message}` : GENERIC_ERROR;
      await this.replyError(interaction, message);
    }
  };

  autocomplete = async (interaction: AutocompleteInteraction): Promise<void> => {
    const { core, logger } = this.context;
    const name = parseCommandName(interaction.commandName);
    const action = name ? COMMAND_DEFINITIONS[name].action : undefined;

    try {
      const allowed = await core.users.hasPermission(interaction.user.id, Permission.ControlServices);
      const choices = action && allowed ? await listServiceChoices(core, action, interaction.options.getFocused()) : [];
      await interaction.respond(choices);
    } catch (err) {
      logger.warn({ err, command: interaction.commandName }, "Autocomplétion impossible");
    }
  };

  private replyError = async (interaction: ChatInputCommandInteraction, content: string): Promise<void> => {
    try {
      if (interaction.deferred || interaction.replied) await interaction.editReply({ content, embeds: [] });
      else await interaction.reply({ content, flags: MessageFlags.Ephemeral });
    } catch (err) {
      this.context.logger.warn({ err }, "Impossible de répondre à l'interaction");
    }
  };
}
