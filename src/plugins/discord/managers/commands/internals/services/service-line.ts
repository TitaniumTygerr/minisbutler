import { HealthStatus } from "../../../../../../commons/types/health-status.ts";
import type { ServiceStatus } from "../../../../../../commons/types/service-status.ts";

type ServiceLine = { kind: "detailed"; text: string } | { kind: "stopped"; label: string };

const STOPPED_STATES = new Set(["exited", "created"]);

const HEALTH_DISPLAY: Record<HealthStatus, [string, string]> = {
  [HealthStatus.Healthy]: ["💚", ""],
  [HealthStatus.None]: ["🟢", ""],
  [HealthStatus.Starting]: ["⏳", "`starting`"],
  [HealthStatus.Unhealthy]: ["❤️‍🩹", "`unhealthy`"],
};

const composeLine = (dot: string, name: string, parts: string[]) => {
  const kept = parts.filter((part) => part !== "");
  return kept.length === 0 ? `${dot} ${name}` : `${dot} ${name} — ${kept.join(" · ")}`;
};

const restartsText = (restartCount: number) => (restartCount === 0 ? "" : `🔁 ${restartCount}`);

export const serviceLine = (service: ServiceStatus, details: string | null): ServiceLine => {
  const { emoji, label } = service.definition;
  const name = `${emoji} **${label}**`;

  if (STOPPED_STATES.has(service.state)) return { kind: "stopped", label };

  if (service.state === "running") {
    const [dot, note] = HEALTH_DISPLAY[service.health];
    return { kind: "detailed", text: composeLine(dot, name, [note, details ?? "", restartsText(service.restartCount)]) };
  }

  return { kind: "detailed", text: composeLine("🔴", name, [`\`${service.state}\``, restartsText(service.restartCount)]) };
};
