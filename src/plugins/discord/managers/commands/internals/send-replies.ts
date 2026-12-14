import type { ChatInputCommandInteraction } from "discord.js";
import { MessageFlags } from "discord.js";
import type { CommandReply } from "../types/command-reply.ts";

export const sendReplies = async (interaction: ChatInputCommandInteraction, replies: CommandReply[]): Promise<void> => {
  const [first, ...others] = replies;
  await interaction.editReply(first ?? { content: "➖ Rien à afficher." });
  for (const reply of others) {
    await interaction.followUp({ ...reply, flags: MessageFlags.Ephemeral });
  }
};
