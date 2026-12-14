import { MachineId } from "../types/machine-id.ts";

const MACHINE_IDS = new Set<string>(Object.values(MachineId));

export const parseMachineId = (value: string): MachineId | null =>
  MACHINE_IDS.has(value) ? (value as MachineId) : null;
