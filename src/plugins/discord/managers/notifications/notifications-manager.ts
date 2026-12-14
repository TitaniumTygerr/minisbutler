import type { Client } from "discord.js";
import type { AnyButlerEvent } from "../../../../dictionaries/events/types/butler-event.ts";
import { renderNotification } from "../../dictionaries/notification/derived/render-notification.ts";
import { fitDiscordContent } from "../../helpers/fit-discord-content.ts";
import type { DiscordContext } from "../../types/discord-context.ts";
import { PendingQueue } from "./internals/pending-queue.ts";

const MAX_PENDING = 50;

export class NotificationsManager {
  private readonly client: Client;
  private readonly context: DiscordContext;
  private readonly pending = new PendingQueue<string>(MAX_PENDING);

  constructor(client: Client, context: DiscordContext) {
    this.client = client;
    this.context = context;
  }

  notify = async (event: AnyButlerEvent): Promise<void> => {
    const content = renderNotification(event);
    if (!this.client.isReady()) {
      this.pending.push(content);
      return;
    }
    await this.send(content);
  };

  flush = async (): Promise<void> => {
    const waiting = this.pending.drain();
    if (waiting.length > 0) this.context.logger.info("Envoi de %d notification(s) en attente", waiting.length);
    for (const content of waiting) await this.send(content);
  };

  private send = async (content: string): Promise<void> => {
    const { core, logger } = this.context;
    try {
      const recipients = await core.users.listAlertRecipients().catch(() => [core.users.ownerDiscordId]);
      await Promise.all(
        recipients.map((id) =>
          this.client.users.send(id, fitDiscordContent(content)).catch((err: unknown) => {
            logger.warn({ err, recipient: id }, "DM impossible");
          }),
        ),
      );
    } catch (err) {
      logger.error({ err }, "Impossible d'envoyer une notification");
    }
  };
}
