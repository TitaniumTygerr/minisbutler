import { formatUptime } from "../../../../../commons/helpers/format-uptime.ts";
import type { PrinterOverview } from "../../../../../commons/types/printer-overview.ts";
import { percentLevel } from "../../../../../dictionaries/levels/derived/percent-level.ts";
import { temperatureLevel } from "../../../../../dictionaries/levels/derived/temperature-level.ts";
import { printerServiceStatuses } from "../../../../../dictionaries/printer-services/derived/printer-service-statuses.ts";
import { formatNumber } from "../../../helpers/format-number.ts";
import { Meter } from "../ui/meter.tsx";
import { ResourceMeters } from "./resource-meters.tsx";
import { ServiceRow } from "./service-row.tsx";

interface PrinterStatusProps {
  printer: PrinterOverview;
}

export const PrinterStatus = ({ printer }: PrinterStatusProps) => {
  if (!printer.reachable) return <p class="empty">Injoignable : VPN coupé, ou Pi éteint.</p>;

  return (
    <>
      <div class="meters">
        <div class="meters-row">
          {printer.uptimeSec !== null && <Meter label="Allumé depuis" value={formatUptime(printer.uptimeSec)} />}
          {printer.cpuTempC !== null && <Meter label="Température" value={`${formatNumber(printer.cpuTempC)} °C`} level={temperatureLevel(printer.cpuTempC)} />}
        </div>
        <div class="meters-row">
          <ResourceMeters resources={printer.resources} />
          {printer.storage && (
            <Meter
              label="Stockage"
              value={`${formatNumber(printer.storage.percent)} %`}
              detail={`${printer.storage.usedGB} / ${printer.storage.totalGB} Go`}
              percent={printer.storage.percent}
              level={percentLevel(printer.storage.percent)}
            />
          )}
        </div>
      </div>
      <hr class="section-separator" />
      <ul class="services">
        {printerServiceStatuses(printer).map((status) => (
          <ServiceRow key={status.label} {...status} />
        ))}
      </ul>
      {printer.throttled && printer.throttled.bits !== 0 && (
        <p class="flash flash-error">
          ⚠️ Anomalie d'alimentation (vcgencmd 0x{printer.throttled.bits.toString(16)}) : sous-tension ou bridage thermique probable.
        </p>
      )}
    </>
  );
};
