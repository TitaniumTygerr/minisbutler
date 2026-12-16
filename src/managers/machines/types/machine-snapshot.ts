import type { HostOverview } from "../../../commons/types/host-overview.ts";
import type { PrinterOverview } from "../../../commons/types/printer-overview.ts";
import type { ServiceOverview } from "../../../commons/types/service-overview.ts";

export type ServicesSnapshot = { list: ServiceOverview[] } | { error: string };

export interface MachineSnapshot {
  at: Date;
  host: HostOverview | null;
  services: ServicesSnapshot | null;
  printer: PrinterOverview | null;
}
