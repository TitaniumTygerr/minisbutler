import { KlippyState } from "../../../commons/types/klippy-state.ts";
import type { PrinterOverview } from "../../../commons/types/printer-overview.ts";
import type { ServiceLevel } from "../../levels/types/service-level.ts";
import { PRINTER_SERVICES } from "../printer-services-dictionary.ts";
import { PrinterService } from "../types/printer-service.ts";
import type { PrinterServiceStatus } from "../types/printer-service-status.ts";

type Status = [ServiceLevel, string];

const KLIPPY_STATUSES: Record<KlippyState, Status> = {
  [KlippyState.Ready]: ["ok", "en ligne"],
  [KlippyState.Startup]: ["warn", "démarre"],
  [KlippyState.Shutdown]: ["danger", "arrêt d'urgence"],
  [KlippyState.Error]: ["danger", "en erreur"],
};

const reachability = (up: boolean): Status => (up ? ["ok", "en ligne"] : ["danger", "injoignable"]);

export const printerServiceStatuses = (printer: PrinterOverview): PrinterServiceStatus[] => {
  const statuses: Record<PrinterService, Status> = {
    [PrinterService.Moonraker]: reachability(printer.moonrakerUp),
    [PrinterService.Klipper]: printer.klippyState ? KLIPPY_STATUSES[printer.klippyState] : ["off", "inconnu"],
    [PrinterService.Mainsail]: reachability(printer.mainsailUp),
    [PrinterService.Crowsnest]: reachability(printer.crowsnestUp),
  };
  return Object.values(PrinterService).map((service) => {
    const [level, text] = statuses[service];
    return { ...PRINTER_SERVICES[service], level, text };
  });
};
