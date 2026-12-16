import { formatUptime } from "../../../../../commons/helpers/format-uptime.ts";
import type { HostOverview } from "../../../../../commons/types/host-overview.ts";
import { percentLevel } from "../../../../../dictionaries/levels/derived/percent-level.ts";
import { temperatureLevel } from "../../../../../dictionaries/levels/derived/temperature-level.ts";
import { formatNumber } from "../../../helpers/format-number.ts";
import { Meter } from "../ui/meter.tsx";
import { ResourceMeters } from "./resource-meters.tsx";

export const HostMeters = ({ host }: { host: HostOverview }) => {
  const { resources, temperatureC, disks, bootedAt } = host;
  return (
    <div class="meters">
      <div class="meters-row">
        {temperatureC !== null && <Meter label="Température" value={`${formatNumber(temperatureC)} °C`} level={temperatureLevel(temperatureC)} />}
        {bootedAt && <Meter label="Allumé depuis" value={formatUptime((Date.now() - bootedAt.getTime()) / 1000)} />}
      </div>
      <div class="meters-row">
        <ResourceMeters resources={resources} />
        {disks.map((disk) => (
          <Meter
            key={disk.id}
            label={disk.label}
            value={`${formatNumber(disk.percent)} %`}
            detail={`${disk.usedGB} / ${disk.totalGB} Go`}
            percent={disk.percent}
            level={percentLevel(disk.percent)}
          />
        ))}
      </div>
    </div>
  );
};
