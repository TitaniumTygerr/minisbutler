import type { EmbedBuilder } from "discord.js";

export interface CommandReply {
  content?: string;
  embeds?: EmbedBuilder[];
}
