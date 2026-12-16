import type { EmbedBuilder } from "discord.js";
import type { Core } from "../../../../../../core/types/core.ts";
import { SourceKind } from "../../../../../../dictionaries/machines/types/source-kind.ts";
import { machinesWith } from "../machines-with.ts";
import { buildPrinterEmbed } from "./build-printer-embed.ts";

export const buildPrinterEmbeds = (core: Core): Promise<EmbedBuilder[]> =>
  Promise.all(
    machinesWith(core, SourceKind.Moonraker).map(async ({ id, definition }) =>
      buildPrinterEmbed(`${definition.emoji} ${definition.label} — Statut & Ressources`, (await core.machines.getSnapshot(id)).printer!),
    ),
  );
