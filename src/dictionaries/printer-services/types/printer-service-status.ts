import type { ServiceLevel } from "../../levels/types/service-level.ts";

export interface PrinterServiceStatus {
  label: string;
  emoji: string;
  level: ServiceLevel;
  text: string;
}
