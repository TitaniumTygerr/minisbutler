import type { MachineDefinition } from "./types/machine-definition.ts";
import { MachineId } from "./types/machine-id.ts";
import { SourceKind } from "./types/source-kind.ts";

export const MACHINES = {
  [MachineId.MiniLab]: {
    label: "MiniLab",
    emoji: "🧪",
    description: "Raspberry Pi 4 : services, VPN et DNS",
    envPrefix: "MINILAB",
    sources: [SourceKind.Docker, SourceKind.Host, SourceKind.WireGuard, SourceKind.Backup],
  },

  [MachineId.MiniCraft]: {
    label: "MiniCraft",
    emoji: "🖨️",
    description: "Raspberry Pi 4 : impression 3D avec Klipper, Moonraker et Mainsail",
    envPrefix: "MINICRAFT",
    sources: [SourceKind.Moonraker],
  },
} as const satisfies Record<MachineId, MachineDefinition>;
