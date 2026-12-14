import type { ContainerStats } from "dockerode";
import { describe, expect, it } from "vitest";
import { HealthStatus } from "../../src/commons/types/health-status.ts";
import { ServiceCategory } from "../../src/dictionaries/service-categories/types/service-category.ts";
import { computeResourceUsage } from "../../src/managers/docker/internals/compute-resource-usage.ts";
import { parseHealthStatus } from "../../src/managers/docker/internals/parse-health-status.ts";
import { parseServiceLabels } from "../../src/managers/docker/internals/parse-service-labels.ts";

describe("parseServiceLabels", () => {
  it("ignore un conteneur sans minilab.service", () => {
    expect(parseServiceLabels({ "com.docker.compose.service": "x" }, "x")).toBeNull();
  });

  it("lit tous les labels", () => {
    expect(
      parseServiceLabels(
        {
          "minilab.service": "valheim",
          "minilab.label": "Valheim",
          "minilab.emoji": "🌲",
          "minilab.category": "game-servers",
          "minilab.controllable": "true",
        },
        "valheim-server",
      ),
    ).toEqual({
      id: "valheim",
      containerName: "valheim-server",
      label: "Valheim",
      emoji: "🌲",
      category: ServiceCategory.Game,
      controllable: true,
    });
  });

  it("complète les labels absents par des valeurs par défaut", () => {
    expect(parseServiceLabels({ "minilab.service": "pingvin-share", "minilab.category": "n'importe quoi" }, "pingvin")).toEqual({
      id: "pingvin-share",
      containerName: "pingvin",
      label: "Pingvin share",
      emoji: "📦",
      category: ServiceCategory.Other,
      controllable: false,
    });
  });
});

describe("parseHealthStatus", () => {
  it("reconnaît les états Docker, et l'absence de healthcheck", () => {
    expect(parseHealthStatus("healthy")).toBe(HealthStatus.Healthy);
    expect(parseHealthStatus("unhealthy")).toBe(HealthStatus.Unhealthy);
    expect(parseHealthStatus("starting")).toBe(HealthStatus.Starting);
    expect(parseHealthStatus(undefined)).toBe(HealthStatus.None);
  });
});

describe("computeResourceUsage", () => {
  const stats = (overrides: { cpu: number; preCpu: number; system: number; preSystem: number; usage: number; inactive?: number }) =>
    ({
      cpu_stats: { cpu_usage: { total_usage: overrides.cpu }, system_cpu_usage: overrides.system, online_cpus: 4 },
      precpu_stats: { cpu_usage: { total_usage: overrides.preCpu }, system_cpu_usage: overrides.preSystem },
      memory_stats: { usage: overrides.usage, limit: 8 * 1024 ** 3, stats: { inactive_file: overrides.inactive ?? 0 } },
    }) as unknown as ContainerStats;

  it("calcule le CPU sur tous les cœurs et retire le cache de la RAM", () => {
    const usage = computeResourceUsage(
      stats({ cpu: 1_500, preCpu: 1_000, system: 20_000, preSystem: 10_000, usage: 600 * 1024 ** 2, inactive: 88 * 1024 ** 2 }),
    );
    expect(usage).toEqual({ cpuPercent: 20, memUsageMB: 512, memPercent: 6.3 });
  });

  it("vaut 0 % de CPU sans relevé précédent exploitable", () => {
    expect(computeResourceUsage(stats({ cpu: 1_000, preCpu: 1_000, system: 0, preSystem: 0, usage: 0 })).cpuPercent).toBe(0);
  });
});
