import type { CommandHandler } from "../../types/command-handler.ts";
import { buildPrinterEmbeds } from "../printer/build-printer-embeds.ts";

export const handleMiniCraft: CommandHandler = async (_interaction, { core }) => {
  const embeds = await buildPrinterEmbeds(core);
  if (embeds.length === 0) return [{ content: "➖ Aucune imprimante configurée." }];
  return [{ embeds }];
};
