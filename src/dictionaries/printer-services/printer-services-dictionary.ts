import { PrinterService } from "./types/printer-service.ts";

export const PRINTER_SERVICES: Record<PrinterService, { label: string; emoji: string }> = {
  [PrinterService.Moonraker]: { label: "Moonraker", emoji: "🌙" },
  [PrinterService.Klipper]: { label: "Klipper", emoji: "🔩" },
  [PrinterService.Mainsail]: { label: "Mainsail", emoji: "⛵" },
  [PrinterService.Crowsnest]: { label: "Crowsnest", emoji: "📷" },
};
