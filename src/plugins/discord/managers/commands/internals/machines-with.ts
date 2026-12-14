import type { Core } from "../../../../../core/types/core.ts";
import type { SourceKind } from "../../../../../dictionaries/machines/types/source-kind.ts";
import type { Machine } from "../../../../../managers/machines/types/machine.ts";

export type MachineWith<S extends SourceKind> = Machine & { [K in S]: NonNullable<Machine[K]> };

export const machinesWith = <S extends SourceKind>(core: Core, source: S): MachineWith<S>[] =>
  core.machines.list().filter((machine): machine is MachineWith<S> => machine[source] !== null);
