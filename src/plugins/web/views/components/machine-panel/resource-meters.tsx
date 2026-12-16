import { formatMem } from "../../../../../commons/helpers/format-mem.ts";
import type { HostResources } from "../../../../../commons/types/host-resources.ts";
import { percentLevel } from "../../../../../dictionaries/levels/derived/percent-level.ts";
import { formatNumber } from "../../../helpers/format-number.ts";
import { Meter } from "../ui/meter.tsx";

export const ResourceMeters = ({ resources }: { resources: HostResources | null }) => {
  if (!resources) return <Meter label="CPU · RAM" value="indisponible" level="warn" />;
  const { cpuPercent, cpuCount, memPercent, memUsedMB, memTotalMB } = resources;
  return (
    <>
      <Meter
        label="CPU"
        value={`${formatNumber(cpuPercent)} %`}
        detail={`${cpuCount} cœur${cpuCount > 1 ? "s" : ""}`}
        percent={cpuPercent}
        level={percentLevel(cpuPercent)}
      />
      <Meter
        label="RAM"
        value={`${formatNumber(memPercent)} %`}
        detail={`${formatMem(memUsedMB)} / ${formatMem(memTotalMB)}`}
        percent={memPercent}
        level={percentLevel(memPercent)}
      />
    </>
  );
};
