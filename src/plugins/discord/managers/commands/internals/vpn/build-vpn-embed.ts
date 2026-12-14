import { EmbedBuilder } from "discord.js";
import { formatDateFr } from "../../../../../../commons/helpers/format-date-fr.ts";
import type { PeerInfo } from "../../../../../../commons/types/peer-info.ts";
import { COLOR_GREEN, COLOR_GREY } from "../colors.ts";

const DISCORD_MAX_FIELDS = 25;

export const buildVpnEmbed = (peers: PeerInfo[]): EmbedBuilder => {
  const connected = peers.filter((peer) => peer.connected);
  const embed = new EmbedBuilder().setTitle("🔒 Peers VPN connectés");
  if (connected.length === 0) return embed.setDescription("Aucun peer connecté actuellement.").setColor(COLOR_GREY);

  return embed.setColor(COLOR_GREEN).addFields(
    connected.slice(0, DISCORD_MAX_FIELDS).map((peer) => ({
      name: `🟢 ${peer.name}`,
      value: `Dernier handshake : \`${peer.lastHandshake ? formatDateFr(peer.lastHandshake) : "inconnu"}\``,
    })),
  );
};

export const buildOverviewVpnEmbed = (peers: PeerInfo[]): EmbedBuilder => {
  const embed = new EmbedBuilder().setTitle("🔒 Overview — Peers VPN");
  if (peers.length === 0) return embed.setDescription("Aucun peer configuré.").setColor(COLOR_GREY);

  const connectedCount = peers.filter((peer) => peer.connected).length;
  return embed
    .setDescription(`**${connectedCount}/${peers.length}** peer(s) connecté(s)`)
    .setColor(connectedCount > 0 ? COLOR_GREEN : COLOR_GREY)
    .addFields(
      peers.slice(0, DISCORD_MAX_FIELDS).map((peer) => ({
        name: `${peer.connected ? "🟢" : "⚫"} ${peer.name}`,
        value: `Dernier handshake :\n\`${peer.lastHandshake ? formatDateFr(peer.lastHandshake) : "jamais connecté"}\``,
        inline: true,
      })),
    );
};
