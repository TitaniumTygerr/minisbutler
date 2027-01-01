import type { Actor } from "../../../commons/types/actor.ts";
import type { BackupEntry } from "../../../commons/types/backup-report.ts";
import type { ServiceAction } from "../../../commons/types/service-action.ts";
import type { EventKind } from "./event-kind.ts";

interface ServiceRef {
  label: string;
  emoji: string;
}

export interface EventPayloads {
  [EventKind.ButlerStarted]: { version: string };
  [EventKind.ServiceDown]: ServiceRef & { state: string; previousState: string; restartCount: number };
  [EventKind.ServiceUp]: ServiceRef & { previousState: string };
  [EventKind.ServiceUnhealthy]: ServiceRef & { containerName: string };
  [EventKind.ServiceHealthy]: ServiceRef;
  [EventKind.ServiceCrashLoop]: ServiceRef & { restartCount: number; containerName: string };
  [EventKind.ServiceControlled]: ServiceRef & { action: ServiceAction; actor: Actor };
  [EventKind.DiskFilling]: { label: string; percent: number; usedGB: number; totalGB: number };
  [EventKind.DiskRecovered]: { label: string; percent: number };
  [EventKind.VpnPeerConnected]: { peer: string; handshakeAt: string };
  [EventKind.VpnPeerDisconnected]: { peer: string; handshakeAt: string };
  [EventKind.BackupReport]: { reportedAt: string; lastBootAt: string | null; entries: BackupEntry[] };
  [EventKind.RebootScheduled]: Record<string, never>;
  [EventKind.DockerUnreachable]: { error: string };
  [EventKind.DockerRecovered]: Record<string, never>;
}
