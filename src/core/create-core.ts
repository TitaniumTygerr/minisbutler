import type { FastifyBaseLogger } from "fastify";
import { DatabaseManager } from "../managers/database/database-manager.ts";
import { EventsManager } from "../managers/events/events-manager.ts";
import { MachinesManager } from "../managers/machines/machines-manager.ts";
import { MetricsManager } from "../managers/metrics/metrics-manager.ts";
import { MonitoringManager } from "../managers/monitoring/monitoring-manager.ts";
import { UsersManager } from "../managers/users/users-manager.ts";
import type { Config } from "./config/types/config.ts";
import type { Core } from "./types/core.ts";

export const createCore = async (config: Config, logger: FastifyBaseLogger): Promise<Core> => {
  const child = (manager: string) => logger.child({ manager });

  const database = new DatabaseManager(config.databaseUrl, child("database"));
  await database.migrate();

  const events = new EventsManager(database, child("events"));
  const machines = new MachinesManager(config, database, events, child("machines"));
  const metrics = new MetricsManager(database);
  const users = new UsersManager(database, config.discord.ownerId);
  const monitoring = new MonitoringManager({ machines, events, metrics }, child("monitoring"));

  return { config, database, events, machines, metrics, users, monitoring };
};
