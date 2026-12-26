import { formatTime } from "../../../helpers/format-time.ts";
import type { MachinePanelData } from "../../../managers/machine-panel/types/machine-panel-data.ts";
import { StatusDot } from "../ui/status-dot.tsx";
import { HostMeters } from "./host-meters.tsx";
import { PrinterStatus } from "./printer-status.tsx";
import { ServicesList } from "./services-list.tsx";
import { VpnList } from "./vpn-list.tsx";

export const MachinePanel = ({ data }: { data: MachinePanelData }) => {
  const { machine, snapshot, reachable } = data;
  const services = snapshot.services && "list" in snapshot.services ? snapshot.services.list : null;
  return (
    <>
      <summary class="panel-header">
        <StatusDot level={reachable ? "ok" : "off"} label={reachable ? "Joignable" : "Injoignable"} />
        <h2>
          <span aria-hidden="true">{machine.definition.emoji}</span> {machine.definition.label}
        </h2>
        <span class="muted">{machine.definition.description}</span>
        <small class="muted">Relevé à {formatTime(snapshot.at)}</small>
      </summary>
      {reachable && (
        <div class="panel-body">
          {data.actionError && (
            <p class="flash flash-error" role="alert">
              {data.actionError}
            </p>
          )}
          {snapshot.host && <HostMeters host={snapshot.host} />}
          {snapshot.host && services && <hr class="section-separator" />}
          {snapshot.printer && <PrinterStatus printer={snapshot.printer} />}
          {services && <ServicesList services={services} canControl={data.canControl} />}
          {services && data.peers && <hr class="section-separator" />}
          {data.peers && <VpnList peers={data.peers} />}
        </div>
      )}
    </>
  );
};
