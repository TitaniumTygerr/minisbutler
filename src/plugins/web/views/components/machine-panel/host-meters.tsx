import { formatMem } from "../../../../../commons/helpers/format-mem.ts";
import { formatUptime } from "../../../../../commons/helpers/format-uptime.ts";
import type { HostOverview } from "../../../../../commons/types/host-overview.ts";
import { percentLevel } from "../../../../../dictionaries/levels/derived/percent-level.ts";
import { temperatureLevel } from "../../../../../dictionaries/levels/derived/temperature-level.ts";
import { formatNumber } from "../../../helpers/format-number.ts";
import { Meter } from "../ui/meter.tsx";

export const HostMeters = ({ host }: { host: HostOverview }) => {
  const { resources, temperatureC, disks, bootedAt } = host;
  return (
    <div class="meters">
      {resources ? (
        <>
          <Meter label="CPU" value={`${formatNumber(resources.cpuPercent)} %`} percent={resources.cpuPercent} level={percentLevel(resources.cpuPercent)} />
          <Meter
            label="RAM"
            value={`${formatNumber(resources.memPercent)} %`}
            detail={`${formatMem(resources.memUsedMB)} / ${formatMem(resources.memTotalMB)}`}
            percent={resources.memPercent}
            level={percentLevel(resources.memPercent)}
          />
        </>
      ) : (
        <Meter label="CPU · RAM" value="indisponible" level="warn" />
      )}
      {temperatureC !== null && <Meter label="Température" value={`${formatNumber(temperatureC)} °C`} level={temperatureLevel(temperatureC)} />}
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
      {bootedAt && <Meter label="Allumé depuis" value={formatUptime((Date.now() - bootedAt.getTime()) / 1000)} />}
    </div>
  );
};
