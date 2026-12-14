import { formatTime } from "../../../helpers/format-time.ts";
import type { MachinePanelData } from "../../../managers/machine-panel/types/machine-panel-data.ts";
import { HostMeters } from "./host-meters.tsx";
import { PrinterStatus } from "./printer-status.tsx";
import { ServicesList } from "./services-list.tsx";
import { VpnList } from "./vpn-list.tsx";

export const MachinePanel = ({ data }: { data: MachinePanelData }) => {
  const { machine } = data;
  return (
    <>
      <header class="panel-header">
        <h2>
          <span aria-hidden="true">{machine.definition.emoji}</span> {machine.definition.label}
        </h2>
        <p class="muted">{machine.definition.description}</p>
        <small class="muted">Mis à jour à {formatTime(data.loadedAt)}</small>
      </header>
      {data.actionError && (
        <p class="flash flash-error" role="alert">
          {data.actionError}
        </p>
      )}
      {data.host && <HostMeters host={data.host} />}
      {data.printer && <PrinterStatus printer={data.printer} peer={data.printerPeer} />}
      {data.servicesError && <p class="flash flash-error">Docker ne répond pas : {data.servicesError}</p>}
      {data.services && <ServicesList services={data.services} canControl={data.canControl} />}
      {data.services && data.peers && <hr class="section-separator" />}
      {data.peers && <VpnList peers={data.peers} />}
    </>
  );
};
