import type { SourceKind } from "./source-kind.ts";

export interface MachineDefinition {
  label: string;
  emoji: string;
  description: string;
  envPrefix: string;
  sources: readonly SourceKind[];
}
