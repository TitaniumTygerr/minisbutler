import { EmbedBuilder } from "discord.js";
import { formatDateFr } from "../../../../../../commons/helpers/format-date-fr.ts";
import { formatUptime } from "../../../../../../commons/helpers/format-uptime.ts";
import { KlippyState } from "../../../../../../commons/types/klippy-state.ts";
import type { PeerInfo } from "../../../../../../commons/types/peer-info.ts";
import type { PrinterOverview } from "../../../../../../commons/types/printer-overview.ts";
import { COLOR_GREEN, COLOR_GREY, COLOR_ORANGE } from "../colors.ts";
import { temperatureEmoji } from "../temperature-emoji.ts";

const KLIPPY_DISPLAY: Record<KlippyState, [string, string]> = {
  [KlippyState.Ready]: ["🟢", "ready"],
  [KlippyState.Startup]: ["🟡", "startup"],
  [KlippyState.Shutdown]: ["🔴", "shutdown"],
  [KlippyState.Error]: ["🔴", "error"],
};

const upDot = (up: boolean) => (up ? "🟢" : "🔴");

const peerLine = (peer: PeerInfo | null | undefined): string => {
  if (peer === undefined) return "➖ Aucun peer VPN associé";
  if (peer === null) return "❓ Peer non trouvé dans la configuration WireGuard";
  const status = peer.connected ? "🟢 connecté" : "⚫ pas de handshake récent";
  const handshake = peer.lastHandshake ? formatDateFr(peer.lastHandshake) : "jamais connecté";
  return `${status}\nDernier handshake : \`${handshake}\``;
};

const describe = (overview: PrinterOverview): string => {
  const temperature =
    overview.cpuTempC === null ? "❌ indisponible" : `${temperatureEmoji(overview.cpuTempC)} **${overview.cpuTempC}°C**`;
  const cpu = overview.cpuPercent === null ? "❌" : `\`${overview.cpuPercent}%\``;
  const memory =
    overview.moonrakerMemMB === null
      ? "❌ indisponible"
      : `Moonraker \`${overview.moonrakerMemMB} Mo\`` +
        (overview.totalMemMB === null ? "" : ` • RAM totale \`${overview.totalMemMB} Mo\``);
  const storage = overview.storage
    ? `💾 \`${overview.storage.usedGB}/${overview.storage.totalGB} Go (${overview.storage.percent}%)\``
    : "💾 ❌ indisponible";
  const uptime = overview.uptimeSec === null ? "❌" : formatUptime(overview.uptimeSec);

  return [
    `🌡️ Température : ${temperature}`,
    `🖥️ CPU : ${cpu}  •  RAM : ${memory}`,
    storage,
    `⏱️ Uptime Moonraker : \`${uptime}\``,
  ].join("\n");
};

export const buildPrinterEmbed = (title: string, overview: PrinterOverview, peer: PeerInfo | null | undefined): EmbedBuilder => {
  const embed = new EmbedBuilder().setTitle(title);
  const vpnField = { name: "🔒 VPN", value: peerLine(peer) };

  if (!overview.reachable) {
    return embed
      .setDescription("❌ L'imprimante est injoignable (VPN coupé, ou Pi éteint).")
      .setColor(COLOR_GREY)
      .addFields(vpnField);
  }

  embed
    .setDescription(describe(overview))
    .setColor(overview.klippyState === KlippyState.Ready ? COLOR_GREEN : COLOR_ORANGE);

  if (overview.throttled && overview.throttled.bits !== 0) {
    embed.addFields({
      name: "⚠️ Alimentation",
      value: `Anomalie détectée (vcgencmd \`0x${overview.throttled.bits.toString(16)}\`) — sous-tension ou bridage thermique probable`,
    });
  }

  const [klippyDot, klippyLabel] = overview.klippyState ? KLIPPY_DISPLAY[overview.klippyState] : ["⚫", "injoignable"];

  return embed.addFields(
    {
      name: "🌐 Mainsail / Moonraker",
      value: `${upDot(overview.mainsailUp)} Mainsail  •  ${upDot(overview.moonrakerUp)} Moonraker`,
      inline: true,
    },
    { name: "🔩 Klipper", value: `${klippyDot} \`${klippyLabel}\``, inline: true },
    { name: "📷 Crowsnest", value: overview.crowsnestUp ? "🟢 actif" : "🔴 injoignable", inline: true },
    vpnField,
  );
};
