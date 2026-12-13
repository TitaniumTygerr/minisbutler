import type { MachineId } from "../../../dictionaries/machines-dictionary/types/machine-id.ts";

interface DockerSourceConfig {
  dockerHost: string;
}

export interface DiskConfig {
  id: string;
  label: string;
  path: string;
}

export interface HostSourceConfig {
  /** Dossier où sont montés proc/stat, proc/meminfo et sys/class/thermal. */
  root: string;
  disks: DiskConfig[];
}

export interface WireGuardSourceConfig {
  container: string;
  interface: string;
  configPath: string;
}

export interface BackupSourceConfig {
  reportPath: string;
  rebootPendingPath: string;
}

export interface MoonrakerSourceConfig {
  moonrakerUrl: string;
  mainsailUrl: string | null;
  crowsnestUrl: string | null;
  vpnPeer: string | null;
}

export interface MachineConfig {
  docker: DockerSourceConfig | null;
  host: HostSourceConfig | null;
  wireguard: WireGuardSourceConfig | null;
  backup: BackupSourceConfig | null;
  moonraker: MoonrakerSourceConfig | null;
}

export interface Config {
  version: string;
  port: number;
  publicUrl: string;
  logLevel: string;
  sessionKey: Buffer;
  databaseUrl: string;
  discord: {
    ownerId: string;
    token: string;
    clientId: string;
    clientSecret: string;
  };
  machines: Record<MachineId, MachineConfig>;
}
