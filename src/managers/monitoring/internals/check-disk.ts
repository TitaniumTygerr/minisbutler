import type { DiskUsage } from "../../../commons/types/disk-usage.ts";
import { createEvent } from "../../../dictionaries/events/derived/create-event.ts";
import type { AnyButlerEvent } from "../../../dictionaries/events/types/butler-event.ts";
import { EventKind } from "../../../dictionaries/events/types/event-kind.ts";
import type { MachineId } from "../../../dictionaries/machines/types/machine-id.ts";
import { DISK_ALERT_PERCENT, DISK_REARM_PERCENT } from "./thresholds.ts";

export const checkDisk = (
  machine: MachineId,
  disk: DiskUsage,
  alerted: boolean,
  now: Date,
): { alerted: boolean; event: AnyButlerEvent | null } => {
  if (!alerted && disk.percent >= DISK_ALERT_PERCENT) {
    return {
      alerted: true,
      event: createEvent(
        EventKind.DiskFilling,
        machine,
        disk.id,
        { label: disk.label, percent: disk.percent, usedGB: disk.usedGB, totalGB: disk.totalGB },
        now,
      ),
    };
  }
  if (alerted && disk.percent < DISK_REARM_PERCENT) {
    return {
      alerted: false,
      event: createEvent(EventKind.DiskRecovered, machine, disk.id, { label: disk.label, percent: disk.percent }, now),
    };
  }
  return { alerted, event: null };
};
