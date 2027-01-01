import { EventKind } from "./types/event-kind.ts";
import { EventSeverity } from "./types/event-severity.ts";

interface EventDefinition {
  severity: EventSeverity;
}

export const EVENTS: Record<EventKind, EventDefinition> = {
  [EventKind.ButlerStarted]: { severity: EventSeverity.Info },
  [EventKind.ServiceDown]: { severity: EventSeverity.Danger },
  [EventKind.ServiceUp]: { severity: EventSeverity.Success },
  [EventKind.ServiceUnhealthy]: { severity: EventSeverity.Danger },
  [EventKind.ServiceHealthy]: { severity: EventSeverity.Success },
  [EventKind.ServiceCrashLoop]: { severity: EventSeverity.Danger },
  [EventKind.ServiceControlled]: { severity: EventSeverity.Info },
  [EventKind.DiskFilling]: { severity: EventSeverity.Warning },
  [EventKind.DiskRecovered]: { severity: EventSeverity.Success },
  [EventKind.VpnPeerConnected]: { severity: EventSeverity.Info },
  [EventKind.VpnPeerDisconnected]: { severity: EventSeverity.Info },
  [EventKind.BackupReport]: { severity: EventSeverity.Info },
  [EventKind.RebootScheduled]: { severity: EventSeverity.Info },
  [EventKind.DockerUnreachable]: { severity: EventSeverity.Danger },
  [EventKind.DockerRecovered]: { severity: EventSeverity.Success },
};
