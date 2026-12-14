import type { ChatInputCommandInteraction } from "discord.js";
import type { DiscordContext } from "../../../types/discord-context.ts";
import type { CommandReply } from "./command-reply.ts";

export type CommandHandler = (interaction: ChatInputCommandInteraction, context: DiscordContext) => Promise<CommandReply[]>;
