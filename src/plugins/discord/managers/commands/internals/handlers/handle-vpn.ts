import { SourceKind } from "../../../../../../dictionaries/machines/types/source-kind.ts";
import type { CommandHandler } from "../../types/command-handler.ts";
import { machinesWith } from "../machines-with.ts";
import { buildVpnEmbed } from "../vpn/build-vpn-embed.ts";
import { listAllPeers } from "../vpn/list-all-peers.ts";

export const handleVpn: CommandHandler = async (_interaction, { core }) => {
  if (machinesWith(core, SourceKind.WireGuard).length === 0) return [{ content: "➖ Aucune machine n'a de VPN configuré." }];
  return [{ embeds: [buildVpnEmbed(listAllPeers(core))] }];
};
