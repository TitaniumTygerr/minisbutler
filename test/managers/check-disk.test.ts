import { describe, expect, it } from "vitest";
import type { DiskUsage } from "../../src/commons/types/disk-usage.ts";
import { EventKind } from "../../src/dictionaries/events/types/event-kind.ts";
import { MachineId } from "../../src/dictionaries/machines/types/machine-id.ts";
import { checkDisk } from "../../src/managers/monitoring/internals/check-disk.ts";

const now = new Date("2026-12-11T12:00:00Z");
const disk = (percent: number): DiskUsage => ({ id: "ssd", label: "SSD", usedGB: percent * 10, totalGB: 1000, percent });

describe("checkDisk", () => {
  it("ne dit rien sous le seuil", () => {
    expect(checkDisk(MachineId.MiniLab, disk(79.9), false, now)).toEqual({ alerted: false, event: null });
  });

  it("alerte en passant le seuil de 80 %", () => {
    const result = checkDisk(MachineId.MiniLab, disk(80), false, now);
    expect(result.alerted).toBe(true);
    expect(result.event).toMatchObject({ kind: EventKind.DiskFilling, subject: "ssd", payload: { label: "SSD", percent: 80 } });
  });

  it("se tait tant que le disque reste au-dessus de 75 %", () => {
    expect(checkDisk(MachineId.MiniLab, disk(92), true, now)).toEqual({ alerted: true, event: null });
    expect(checkDisk(MachineId.MiniLab, disk(76), true, now)).toEqual({ alerted: true, event: null });
  });

  it("annonce le retour sous 75 % et réarme l'alerte", () => {
    const result = checkDisk(MachineId.MiniLab, disk(74), true, now);
    expect(result.alerted).toBe(false);
    expect(result.event).toMatchObject({ kind: EventKind.DiskRecovered, payload: { percent: 74 } });
  });
});
