import { formatUptime } from "../../../../../commons/helpers/format-uptime.ts";
import { KlippyState } from "../../../../../commons/types/klippy-state.ts";
import type { PeerInfo } from "../../../../../commons/types/peer-info.ts";
import type { PrinterOverview } from "../../../../../commons/types/printer-overview.ts";
import { percentLevel } from "../../../../../dictionaries/levels/derived/percent-level.ts";
import { temperatureLevel } from "../../../../../dictionaries/levels/derived/temperature-level.ts";
import { formatNumber } from "../../../helpers/format-number.ts";
import { formatRelative } from "../../../helpers/format-relative.ts";
import { Meter } from "../ui/meter.tsx";
import { StatusDot } from "../ui/status-dot.tsx";

interface PrinterStatusProps {
  printer: PrinterOverview;
  peer: PeerInfo | null;
}

const klippyLevel = (state: KlippyState | null) => {
  if (state === KlippyState.Ready) return "ok";
  if (state === KlippyState.Startup) return "warn";
  if (state === null) return "off";
  return "danger";
};

export const PrinterStatus = ({ printer, peer }: PrinterStatusProps) => {
  const peerLine = peer && (
    <p class="muted">
      VPN : {peer.connected ? "connecté" : "pas de handshake récent"}
      {peer.lastHandshake && ` · dernier handshake ${formatRelative(peer.lastHandshake)}`}
    </p>
  );

  if (!printer.reachable) {
    return (
      <div class="printer">
        <p class="empty">Injoignable : VPN coupé, ou Pi éteint.</p>
        {peerLine}
      </div>
    );
  }

  const chips: Array<[string, "ok" | "warn" | "danger" | "off", string]> = [
    ["Moonraker", printer.moonrakerUp ? "ok" : "danger", printer.moonrakerUp ? "en ligne" : "injoignable"],
    ["Klipper", klippyLevel(printer.klippyState), printer.klippyState ?? "injoignable"],
    ["Mainsail", printer.mainsailUp ? "ok" : "danger", printer.mainsailUp ? "en ligne" : "injoignable"],
    ["Crowsnest", printer.crowsnestUp ? "ok" : "danger", printer.crowsnestUp ? "en ligne" : "injoignable"],
  ];

  return (
    <div class="printer">
      <div class="meters">
        {printer.cpuTempC !== null && <Meter label="Température" value={`${formatNumber(printer.cpuTempC)} °C`} level={temperatureLevel(printer.cpuTempC)} />}
        {printer.cpuPercent !== null && <Meter label="CPU" value={`${formatNumber(printer.cpuPercent)} %`} percent={printer.cpuPercent} />}
        {printer.moonrakerMemMB !== null && (
          <Meter label="RAM Moonraker" value={`${printer.moonrakerMemMB} Mo`} detail={printer.totalMemMB !== null ? `sur ${printer.totalMemMB} Mo` : undefined} />
        )}
        {printer.storage && (
          <Meter
            label="Stockage"
            value={`${formatNumber(printer.storage.percent)} %`}
            detail={`${printer.storage.usedGB} / ${printer.storage.totalGB} Go`}
            percent={printer.storage.percent}
            level={percentLevel(printer.storage.percent)}
          />
        )}
        {printer.uptimeSec !== null && <Meter label="Allumé depuis" value={formatUptime(printer.uptimeSec)} />}
      </div>
      <ul class="chips">
        {chips.map(([name, level, text]) => (
          <li key={name} class="chip">
            <StatusDot level={level} label={text} /> {name} <small>{text}</small>
          </li>
        ))}
      </ul>
      {printer.throttled && printer.throttled.bits !== 0 && (
        <p class="flash flash-error">
          ⚠️ Anomalie d'alimentation (vcgencmd 0x{printer.throttled.bits.toString(16)}) : sous-tension ou bridage thermique probable.
        </p>
      )}
      {peerLine}
    </div>
  );
};
