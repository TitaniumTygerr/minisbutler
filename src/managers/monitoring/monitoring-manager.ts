import type { FastifyBaseLogger } from "fastify";
import { runEvery } from "../../commons/helpers/run-every.ts";
import type { HostOverview } from "../../commons/types/host-overview.ts";
import { createEvent } from "../../dictionaries/events/derived/create-event.ts";
import type { AnyButlerEvent } from "../../dictionaries/events/types/butler-event.ts";
import { EventKind } from "../../dictionaries/events/types/event-kind.ts";
import type { MachineId } from "../../dictionaries/machines/types/machine-id.ts";
import type { EventsManager } from "../events/events-manager.ts";
import type { MachinesManager } from "../machines/machines-manager.ts";
import type { Machine } from "../machines/types/machine.ts";
import type { ServicesSnapshot } from "../machines/types/machine-snapshot.ts";
import type { MetricsManager } from "../metrics/metrics-manager.ts";
import { checkDisk } from "./internals/check-disk.ts";
import { checkServiceStatus } from "./internals/check-service-status.ts";
import { hostSamples } from "./internals/host-samples.ts";
import { peerChangeToEvent } from "./internals/peer-change-to-event.ts";
import { printerSamples } from "./internals/printer-samples.ts";
import { serviceSamples } from "./internals/service-samples.ts";
import type { ServiceState } from "./types/service-state.ts";

const SNAPSHOT_INTERVAL_MS = 60_000;
const WIREGUARD_INTERVAL_MS = 15_000;
const BACKUP_INTERVAL_MS = 5 * 60_000;
const ROLLUP_INTERVAL_MS = 5 * 60_000;
const PURGE_INTERVAL_MS = 60 * 60_000;
const INITIAL_DELAY_MS = 5_000;
const BACKUP_INITIAL_DELAY_MS = 30_000;
const ROLLUP_INITIAL_DELAY_MS = 60_000;
const PURGE_INITIAL_DELAY_MS = 2 * 60_000;
const EXPECTED_CHANGE_WINDOW_MS = 3 * 60_000;
const EVENTS_RETENTION_MS = 90 * 24 * 3_600_000;

interface MonitoringDeps {
  machines: MachinesManager;
  events: EventsManager;
  metrics: MetricsManager;
}

export class MonitoringManager {
  private readonly deps: MonitoringDeps;
  private readonly logger: FastifyBaseLogger;
  private stops: Array<() => void> = [];

  private readonly serviceStates = new Map<string, ServiceState>();
  private readonly diskAlerts = new Map<string, boolean>();
  private readonly dockerInError = new Map<MachineId, boolean>();
  private readonly expectedChanges = new Map<string, number>();
  private readonly wireguardBaselined = new Set<MachineId>();

  constructor(deps: MonitoringDeps, logger: FastifyBaseLogger) {
    this.deps = deps;
    this.logger = logger;
  }

  start = async (): Promise<void> => {
    this.stops.push(
      this.deps.events.subscribe((event) => {
        if (event.kind === EventKind.ServiceControlled && event.machine) {
          this.expectedChanges.set(`${event.machine}/${event.subject}`, Date.now() + EXPECTED_CHANGE_WINDOW_MS);
        }
      }),
    );

    for (const machine of this.deps.machines.list()) {
      await this.restoreBackupState(machine);
      const every = (label: string, intervalMs: number, task: () => Promise<void>, initialDelayMs = INITIAL_DELAY_MS) =>
        this.schedule(`${machine.id}/${label}`, intervalMs, task, initialDelayMs);

      every("snapshot", SNAPSHOT_INTERVAL_MS, () => this.pollSnapshot(machine));
      if (machine.wireguard) every("wireguard", WIREGUARD_INTERVAL_MS, () => this.pollWireGuard(machine));
      if (machine.backup) every("backup", BACKUP_INTERVAL_MS, () => this.pollBackup(machine), BACKUP_INITIAL_DELAY_MS);
    }

    this.schedule("metrics/rollup", ROLLUP_INTERVAL_MS, () => this.deps.metrics.rollup(), ROLLUP_INITIAL_DELAY_MS);
    this.schedule("purge", PURGE_INTERVAL_MS, () => this.purge(), PURGE_INITIAL_DELAY_MS);
    this.logger.info(`Surveillance démarrée sur ${this.deps.machines.list().length} machine(s)`);
  };

  stop = (): void => {
    for (const stop of this.stops) stop();
    this.stops = [];
  };

  private pollSnapshot = async (machine: Machine): Promise<void> => {
    const snapshot = await this.deps.machines.refresh(machine.id);
    if (snapshot.host) await this.checkHost(machine.id, snapshot.host, snapshot.at);
    if (snapshot.printer) await this.deps.metrics.record(printerSamples(machine.id, snapshot.printer, snapshot.at));
    if (snapshot.services) await this.checkServices(machine.id, snapshot.services, snapshot.at);
  };

  private checkServices = async (machineId: MachineId, services: ServicesSnapshot, now: Date): Promise<void> => {
    if ("error" in services) {
      if (!this.dockerInError.get(machineId)) {
        this.dockerInError.set(machineId, true);
        await this.emit([createEvent(EventKind.DockerUnreachable, machineId, "", { error: services.error }, now)]);
      }
      throw new Error(services.error);
    }

    const events: AnyButlerEvent[] = [];
    if (this.dockerInError.get(machineId)) {
      this.dockerInError.set(machineId, false);
      events.push(createEvent(EventKind.DockerRecovered, machineId, "", {}, now));
    }

    for (const service of services.list) {
      const key = `${machineId}/${service.definition.id}`;
      const expiresAt = this.expectedChanges.get(key);
      const expectedChange = expiresAt !== undefined && expiresAt > now.getTime();
      const previous = this.serviceStates.get(key);

      const result = checkServiceStatus(service, previous, { now, expectedChange });
      this.serviceStates.set(key, result.state);
      events.push(...result.events);
      if (previous && previous.lastState !== service.state) this.expectedChanges.delete(key);
    }
    for (const [key, expiresAt] of this.expectedChanges) if (expiresAt <= now.getTime()) this.expectedChanges.delete(key);

    await this.emit(events);
    await this.deps.metrics.record(serviceSamples(services.list, now));
  };

  private checkHost = async (machineId: MachineId, host: HostOverview, now: Date): Promise<void> => {
    const events: AnyButlerEvent[] = [];
    for (const disk of host.disks) {
      const key = `${machineId}/${disk.id}`;
      const result = checkDisk(machineId, disk, this.diskAlerts.get(key) ?? false, now);
      this.diskAlerts.set(key, result.alerted);
      if (result.event) events.push(result.event);
    }

    await this.emit(events);
    await this.deps.metrics.record(hostSamples(machineId, host, now));
  };

  private pollWireGuard = async (machine: Machine): Promise<void> => {
    const now = new Date();
    const changes = await machine.wireguard!.refresh(now);
    if (!this.wireguardBaselined.has(machine.id)) {
      this.wireguardBaselined.add(machine.id);
      return;
    }
    await this.emit(changes.map((change) => peerChangeToEvent(machine.id, change, now)));
  };

  private pollBackup = async (machine: Machine): Promise<void> => {
    const now = new Date();
    const { host } = await this.deps.machines.getSnapshot(machine.id);
    const lastBootAt = host?.bootedAt ?? null;
    if (lastBootAt && (await machine.backup!.readNewReboot(lastBootAt, now))) {
      await this.emit([createEvent(EventKind.RebootScheduled, machine.id, "", {}, now)]);
    }

    const report = await machine.backup!.readNewReport(now);
    if (!report) return;

    await this.emit([
      createEvent(
        EventKind.BackupReport,
        machine.id,
        "",
        { reportedAt: report.timestamp.toISOString(), lastBootAt: lastBootAt?.toISOString() ?? null, entries: report.entries },
        now,
      ),
    ]);
  };

  private purge = async (): Promise<void> => {
    const now = new Date();
    await this.deps.metrics.purge(now);
    await this.deps.events.purge(new Date(now.getTime() - EVENTS_RETENTION_MS));
  };

  private restoreBackupState = async (machine: Machine): Promise<void> => {
    if (!machine.backup) return;
    try {
      const [last] = await this.deps.events.list({ limit: 1, kind: EventKind.BackupReport, machine: machine.id });
      if (last?.kind === EventKind.BackupReport) machine.backup.markAsSeen(new Date(last.payload.reportedAt));
    } catch (err) {
      this.logger.warn({ err }, `Impossible de relire le dernier rapport de sauvegarde de ${machine.id}`);
    }
  };

  private emit = async (events: AnyButlerEvent[]): Promise<void> => {
    for (const event of events) await this.deps.events.emit(event);
  };

  private schedule = (name: string, intervalMs: number, task: () => Promise<void>, initialDelayMs: number): void => {
    let failing = false;
    const run = async (): Promise<void> => {
      await task();
      if (failing) {
        failing = false;
        this.logger.info(`Relevé ${name} rétabli`);
      }
    };
    this.stops.push(
      runEvery(intervalMs, run, {
        initialDelayMs,
        onError: (err) => {
          if (failing) return this.logger.debug({ err }, `Relevé ${name} toujours en échec`);
          failing = true;
          this.logger.warn({ err }, `Relevé ${name} en échec (prochain message à son rétablissement)`);
        },
      }),
    );
  };
}
