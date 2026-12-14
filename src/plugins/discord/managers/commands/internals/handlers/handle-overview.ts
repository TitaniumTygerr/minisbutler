import type { EmbedBuilder } from "discord.js";
import { isDefined } from "../../../../../../commons/helpers/is-defined.ts";
import type { Core } from "../../../../../../core/types/core.ts";
import { SourceKind } from "../../../../../../dictionaries/machines/types/source-kind.ts";
import type { CommandHandler } from "../../types/command-handler.ts";
import type { CommandReply } from "../../types/command-reply.ts";
import { hostText } from "../host/host-text.ts";
import { storageText } from "../host/storage-text.ts";
import { temperatureText } from "../host/temperature-text.ts";
import type { MachineWith } from "../machines-with.ts";
import { machinesWith } from "../machines-with.ts";
import { buildPrinterEmbeds } from "../printer/build-printer-embeds.ts";
import { buildServicesMessage } from "../services/build-services-message.ts";
import { dockerUnreachableText } from "../services/docker-unreachable-text.ts";
import { resourceDetails } from "../services/resource-details.ts";
import { buildOverviewVpnEmbed } from "../vpn/build-vpn-embed.ts";
import { listAllPeers } from "../vpn/list-all-peers.ts";

const machineHeader = async ({ definition, host }: MachineWith<SourceKind.Docker>): Promise<string[]> => {
  const title = `## 📊 Overview — ${definition.emoji} ${definition.label}`;
  if (!host) return [title];
  const overview = await host.getOverview();
  return [title, `${temperatureText(overview.temperatureC)} · ${hostText(overview.resources)}`, storageText(overview.disks)].filter(
    isDefined,
  );
};

const machineContent = async (core: Core, machine: MachineWith<SourceKind.Docker>): Promise<string> => {
  const header = await machineHeader(machine);
  try {
    const services = await core.machines.getServices(machine.id);
    return buildServicesMessage(header, services, (service) => resourceDetails(service.usage, false));
  } catch (err) {
    return [...header, dockerUnreachableText(err)].join("\n");
  }
};

const buildEmbeds = async (core: Core): Promise<EmbedBuilder[]> => {
  const vpn = machinesWith(core, SourceKind.WireGuard).length > 0 ? [buildOverviewVpnEmbed(listAllPeers(core))] : [];
  return [...vpn, ...(await buildPrinterEmbeds(core))];
};

export const handleOverview: CommandHandler = async (_interaction, { core }) => {
  const [contents, embeds] = await Promise.all([
    Promise.all(machinesWith(core, SourceKind.Docker).map((machine) => machineContent(core, machine))),
    buildEmbeds(core),
  ]);

  const [first = "## 📊 Overview", ...others] = contents;
  const replies: CommandReply[] = [{ content: first, embeds }, ...others.map((content) => ({ content }))];
  return replies;
};
