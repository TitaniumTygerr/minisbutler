import { Events } from "discord.js";
import type { FastifyInstance } from "fastify";
import fp from "fastify-plugin";
import { buildSlashCommands } from "./dictionaries/command/derived/build-slash-commands.ts";
import { createDiscordClient } from "./internals/create-discord-client.ts";
import { CommandsManager } from "./managers/commands/commands-manager.ts";
import { NotificationsManager } from "./managers/notifications/notifications-manager.ts";
import type { DiscordContext } from "./types/discord-context.ts";

const LOGIN_RETRY_MS = 30_000;

const discordPlugin = async (app: FastifyInstance): Promise<void> => {
  const context: DiscordContext = { core: app.core, logger: app.log.child({ plugin: "discord" }) };
  const { logger } = context;
  const { token } = app.core.config.discord;

  const client = createDiscordClient();
  const commands = new CommandsManager(context);
  const notifications = new NotificationsManager(client, context);

  const unsubscribe = app.core.events.subscribe((event) => notifications.notify(event));

  client.once(Events.ClientReady, async (ready) => {
    logger.info("Connecté à Discord en tant que %s", ready.user.tag);
    try {
      await ready.application.commands.set(buildSlashCommands());
      logger.info("Commandes slash enregistrées");
    } catch (err) {
      logger.error({ err }, "Impossible d'enregistrer les commandes slash");
    }
    await notifications.flush();
  });

  client.on(Events.InteractionCreate, (interaction) => {
    if (interaction.isChatInputCommand()) void commands.handle(interaction);
    else if (interaction.isAutocomplete()) void commands.autocomplete(interaction);
  });

  client.on(Events.Error, (err) => logger.error({ err }, "Erreur du client Discord"));
  client.on(Events.Warn, (message) => logger.warn(message));

  let loginRetry: NodeJS.Timeout | undefined;
  const login = (): void => {
    client.login(token).catch((err: unknown) => {
      logger.error({ err }, "Connexion à Discord impossible, nouvel essai dans 30 s");
      loginRetry = setTimeout(login, LOGIN_RETRY_MS);
    });
  };

  app.addHook("onReady", async () => login());

  app.addHook("onClose", async () => {
    clearTimeout(loginRetry);
    unsubscribe();
    await client.destroy();
  });
};

export default fp(discordPlugin, { name: "discord", dependencies: ["core"] });
