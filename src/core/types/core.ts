import type { DatabaseManager } from "../../managers/database/database-manager.ts";
import type { EventsManager } from "../../managers/events/events-manager.ts";
import type { MachinesManager } from "../../managers/machines/machines-manager.ts";
import type { MetricsManager } from "../../managers/metrics/metrics-manager.ts";
import type { MonitoringManager } from "../../managers/monitoring/monitoring-manager.ts";
import type { UsersManager } from "../../managers/users/users-manager.ts";
import type { Config } from "../config/types/config.ts";

export interface Core {
  config: Config;
  database: DatabaseManager;
  events: EventsManager;
  machines: MachinesManager;
  metrics: MetricsManager;
  users: UsersManager;
  monitoring: MonitoringManager;
}
