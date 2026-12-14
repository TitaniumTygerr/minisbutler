import { HealthStatus } from "../../../commons/types/health-status.ts";

const HEALTH_STATUSES = new Set<string>(Object.values(HealthStatus));

export const parseHealthStatus = (value: string | undefined): HealthStatus =>
  value !== undefined && HEALTH_STATUSES.has(value) ? (value as HealthStatus) : HealthStatus.None;
