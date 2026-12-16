import { EmbedBuilder } from "discord.js";
import { formatUptime } from "../../../../../../commons/helpers/format-uptime.ts";
import { KlippyState } from "../../../../../../commons/types/klippy-state.ts";
import type { PrinterOverview } from "../../../../../../commons/types/printer-overview.ts";
import type { ServiceLevel } from "../../../../../../dictionaries/levels/types/service-level.ts";
import { printerServiceStatuses } from "../../../../../../dictionaries/printer-services/derived/printer-service-statuses.ts";
import { COLOR_GREEN, COLOR_GREY, COLOR_ORANGE } from "../colors.ts";
import { hostText } from "../host/host-text.ts";
import { composeServiceLine } from "../services/compose-service-line.ts";
import { temperatureEmoji } from "../temperature-emoji.ts";

const LEVEL_DOTS: Record<ServiceLevel, string> = { ok: "🟢", warn: "⏳", danger: "🔴", off: "⚫" };

const servicesText = (overview: PrinterOverview): string =>
  printerServiceStatuses(overview)
    .map(({ emoji, label, level, text }) => composeServiceLine(LEVEL_DOTS[level], `${emoji} **${label}**`, level === "ok" ? [] : [`\`${text}\``]))
    .join("\n");

const describe = (overview: PrinterOverview): string => {
  const temperature =
    overview.cpuTempC === null ? "❌ indisponible" : `${temperatureEmoji(overview.cpuTempC)} **${overview.cpuTempC}°C**`;
  const storage = overview.storage
    ? `💾 \`${overview.storage.usedGB}/${overview.storage.totalGB} Go (${overview.storage.percent}%)\``
    : "💾 ❌ indisponible";
  const uptime = overview.uptimeSec === null ? "❌" : formatUptime(overview.uptimeSec);

  return [
    `🌡️ Température : ${temperature}`,
    hostText(overview.resources),
    storage,
    `⏱️ Uptime Moonraker : \`${uptime}\``,
  ].join("\n");
};

export const buildPrinterEmbed = (title: string, overview: PrinterOverview): EmbedBuilder => {
  const embed = new EmbedBuilder().setTitle(title);

  if (!overview.reachable) {
    return embed.setDescription("❌ L'imprimante est injoignable (VPN coupé, ou Pi éteint).").setColor(COLOR_GREY);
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

  return embed.addFields({ name: "⚙️ Services", value: servicesText(overview) });
};
