import { formatTime } from "../../../helpers/format-time.ts";
import type { MachinePanelData } from "../../../managers/machine-panel/types/machine-panel-data.ts";
import { HostMeters } from "./host-meters.tsx";
import { PrinterStatus } from "./printer-status.tsx";
import { ServicesList } from "./services-list.tsx";
import { VpnList } from "./vpn-list.tsx";

export const MachinePanel = ({ data }: { data: MachinePanelData }) => {
  const { machine, snapshot } = data;
  return (
    <>
      <header class="panel-header">
        <h2>
          <span aria-hidden="true">{machine.definition.emoji}</span> {machine.definition.label}
        </h2>
        <p class="muted">{machine.definition.description}</p>
        <small class="muted">Relevé à {formatTime(snapshot.at)}</small>
      </header>
      {data.actionError && (
        <p class="flash flash-error" role="alert">
          {data.actionError}
        </p>
      )}
      {snapshot.host && <HostMeters host={snapshot.host} />}
      {snapshot.host && snapshot.services && <hr class="section-separator" />}
      {snapshot.printer && <PrinterStatus printer={snapshot.printer} />}
      {snapshot.services &&
        ("error" in snapshot.services ? (
          <p class="flash flash-error">Docker ne répond pas : {snapshot.services.error}</p>
        ) : (
          <ServicesList services={snapshot.services.list} canControl={data.canControl} />
        ))}
      {snapshot.services && data.peers && <hr class="section-separator" />}
      {data.peers && <VpnList peers={data.peers} />}
    </>
  );
};
