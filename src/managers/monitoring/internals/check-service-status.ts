import { HealthStatus } from "../../../commons/types/health-status.ts";
import type { ServiceStatus } from "../../../commons/types/service-status.ts";
import { createEvent } from "../../../dictionaries/events/derived/create-event.ts";
import type { AnyButlerEvent } from "../../../dictionaries/events/types/butler-event.ts";
import { EventKind } from "../../../dictionaries/events/types/event-kind.ts";
import type { ServiceState } from "../types/service-state.ts";
import { RESTART_ALERT_THRESHOLD } from "./thresholds.ts";

interface CheckServiceOptions {
  now: Date;
  expectedChange: boolean;
}

/** Un service vu pour la première fois sert de référence, sans alerte. */
export const checkServiceStatus = (
  status: ServiceStatus,
  previous: ServiceState | undefined,
  options: CheckServiceOptions,
): { state: ServiceState; events: AnyButlerEvent[] } => {
  if (!previous) {
    return {
      state: { lastState: status.state, lastHealth: status.health, lastRestartCount: status.restartCount, alertedRestart: false },
      events: [],
    };
  }

  const { id, label, emoji, containerName } = status.definition;
  const events: AnyButlerEvent[] = [];
  let alertedRestart = previous.alertedRestart;

  if (previous.lastState !== status.state) {
    alertedRestart = false;
    if (!options.expectedChange) {
      events.push(
        status.state === "running"
          ? createEvent(EventKind.ServiceUp, status.machine, id, { label, emoji, previousState: previous.lastState }, options.now)
          : createEvent(
              EventKind.ServiceDown,
              status.machine,
              id,
              { label, emoji, state: status.state, previousState: previous.lastState, restartCount: status.restartCount },
              options.now,
            ),
      );
    }
  }

  // Seulement quand le service tourne : un conteneur arrêté volontairement
  // garde souvent son dernier healthcheck à « unhealthy », sans rien d'anormal.
  const healthChanged = previous.lastHealth !== status.health && status.health !== HealthStatus.None;
  if (healthChanged && status.state === "running") {
    if (status.health === HealthStatus.Unhealthy) {
      events.push(createEvent(EventKind.ServiceUnhealthy, status.machine, id, { label, emoji, containerName }, options.now));
    } else if (status.health === HealthStatus.Healthy && previous.lastHealth === HealthStatus.Unhealthy) {
      events.push(createEvent(EventKind.ServiceHealthy, status.machine, id, { label, emoji }, options.now));
    }
  }

  if (status.restartCount > previous.lastRestartCount && status.restartCount >= RESTART_ALERT_THRESHOLD && !alertedRestart) {
    events.push(
      createEvent(EventKind.ServiceCrashLoop, status.machine, id, { label, emoji, restartCount: status.restartCount, containerName }, options.now),
    );
    alertedRestart = true;
  }

  return {
    state: {
      lastState: status.state,
      lastHealth: healthChanged ? status.health : previous.lastHealth,
      lastRestartCount: status.restartCount,
      alertedRestart,
    },
    events,
  };
};
