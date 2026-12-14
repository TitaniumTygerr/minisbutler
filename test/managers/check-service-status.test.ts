import { describe, expect, it } from "vitest";
import { HealthStatus } from "../../src/commons/types/health-status.ts";
import { EventKind } from "../../src/dictionaries/events/types/event-kind.ts";
import { checkServiceStatus } from "../../src/managers/monitoring/internals/check-service-status.ts";
import type { ServiceState } from "../../src/managers/monitoring/types/service-state.ts";
import { serviceStatus } from "../fixtures/service-status.ts";

const now = new Date("2026-12-11T12:00:00Z");
const options = { now, expectedChange: false };

const previous = (overrides: Partial<ServiceState> = {}): ServiceState => ({
  lastState: "running",
  lastHealth: HealthStatus.None,
  lastRestartCount: 0,
  alertedRestart: false,
  ...overrides,
});

const kinds = (result: ReturnType<typeof checkServiceStatus>) => result.events.map((event) => event.kind);

describe("checkServiceStatus", () => {
  it("prend un service vu pour la première fois comme référence, sans alerte", () => {
    const result = checkServiceStatus(serviceStatus({ state: "exited", restartCount: 5 }), undefined, options);
    expect(result.events).toEqual([]);
    expect(result.state).toEqual({ lastState: "exited", lastHealth: HealthStatus.None, lastRestartCount: 5, alertedRestart: false });
  });

  it("alerte quand un service passe de running à exited", () => {
    const result = checkServiceStatus(serviceStatus({ state: "exited", restartCount: 1 }), previous(), options);
    expect(result.events).toEqual([
      {
        kind: EventKind.ServiceDown,
        machine: "minilab",
        subject: "jellyfin",
        at: now,
        payload: { label: "Jellyfin", emoji: "📦", state: "exited", previousState: "running", restartCount: 1 },
      },
    ]);
  });

  it("annonce le retour quand un service repasse à running", () => {
    const result = checkServiceStatus(serviceStatus(), previous({ lastState: "exited" }), options);
    expect(kinds(result)).toEqual([EventKind.ServiceUp]);
    expect(result.events[0]?.payload).toMatchObject({ previousState: "exited" });
  });

  it("ne signale pas un changement d'état attendu après une action manuelle", () => {
    const result = checkServiceStatus(serviceStatus({ state: "exited" }), previous(), { now, expectedChange: true });
    expect(result.events).toEqual([]);
    expect(result.state.lastState).toBe("exited");
  });

  it("n'alerte jamais sur la santé d'un service sans healthcheck", () => {
    const result = checkServiceStatus(serviceStatus({ health: HealthStatus.None }), previous({ lastHealth: HealthStatus.Healthy }), options);
    expect(result.events).toEqual([]);
    expect(result.state.lastHealth).toBe(HealthStatus.Healthy);
  });

  it("alerte quand un service qui tourne devient unhealthy", () => {
    const result = checkServiceStatus(serviceStatus({ health: HealthStatus.Unhealthy }), previous({ lastHealth: HealthStatus.Healthy }), options);
    expect(kinds(result)).toEqual([EventKind.ServiceUnhealthy]);
    expect(result.events[0]?.payload).toMatchObject({ containerName: "jellyfin" });
  });

  it("annonce le retour à healthy d'un service qui tournait", () => {
    const result = checkServiceStatus(serviceStatus({ health: HealthStatus.Healthy }), previous({ lastHealth: HealthStatus.Unhealthy }), options);
    expect(kinds(result)).toEqual([EventKind.ServiceHealthy]);
  });

  it("ignore un changement de santé quand le service ne tourne pas", () => {
    const result = checkServiceStatus(
      serviceStatus({ state: "exited", health: HealthStatus.Unhealthy }),
      previous({ lastState: "exited", lastHealth: HealthStatus.Healthy }),
      options,
    );
    expect(result.events).toEqual([]);
  });

  it("n'alerte pas sur le passage par starting", () => {
    const starting = checkServiceStatus(serviceStatus({ health: HealthStatus.Starting }), previous({ lastHealth: HealthStatus.Healthy }), options);
    expect(starting.events).toEqual([]);

    const healthy = checkServiceStatus(serviceStatus({ health: HealthStatus.Healthy }), starting.state, options);
    expect(healthy.events).toEqual([]);
  });

  it("signale une boucle de crash une fois, au seuil de 3 redémarrages", () => {
    const below = checkServiceStatus(serviceStatus({ restartCount: 2 }), previous({ lastRestartCount: 1 }), options);
    expect(below.events).toEqual([]);

    const atThreshold = checkServiceStatus(serviceStatus({ restartCount: 3 }), below.state, options);
    expect(kinds(atThreshold)).toEqual([EventKind.ServiceCrashLoop]);
    expect(atThreshold.state.alertedRestart).toBe(true);
  });

  it("ne répète pas la boucle de crash tant que l'état ne change pas", () => {
    const result = checkServiceStatus(serviceStatus({ restartCount: 6 }), previous({ lastRestartCount: 4, alertedRestart: true }), options);
    expect(result.events).toEqual([]);
  });

  it("réarme la boucle de crash après un changement d'état", () => {
    const down = checkServiceStatus(
      serviceStatus({ state: "restarting", restartCount: 5 }),
      previous({ lastRestartCount: 4, alertedRestart: true }),
      options,
    );
    expect(kinds(down)).toEqual([EventKind.ServiceDown, EventKind.ServiceCrashLoop]);
  });

  it("signale la boucle de crash même si le service ne tourne pas", () => {
    const result = checkServiceStatus(
      serviceStatus({ state: "restarting", restartCount: 4 }),
      previous({ lastState: "restarting", lastRestartCount: 3 }),
      options,
    );
    expect(kinds(result)).toEqual([EventKind.ServiceCrashLoop]);
  });
});
