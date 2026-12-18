import { describe, expect, it } from "vitest";
import { ConfigError } from "../../src/core/config/internals/config-error.ts";
import { parseDisks } from "../../src/core/config/internals/parse-disks.ts";
import { loadConfig } from "../../src/core/config/load-config.ts";
import { MachineId } from "../../src/dictionaries/machines/types/machine-id.ts";

const BASE_ENV = {
  DATABASE_URL: "mysql://u:p@db:3306/minisbutler",
  DISCORD_OWNER_ID: "123",
  DISCORD_TOKEN: "token",
  DISCORD_CLIENT_ID: "client",
  DISCORD_CLIENT_SECRET: "secret",
  SESSION_KEY: "ab".repeat(32),
  PUBLIC_URL: "https://butler.example.org/",
  MINILAB_DOCKER_HOST: "unix:///var/run/docker.sock",
  MINILAB_DISKS: "Système=/host/disks/system, SSD=/host/disks/ssd",
  MINIGATE_DOCKER_HOST: "tcp://192.168.1.2:2375",
  MINIGATE_PROBE_CONTAINER: "probe",
  MINICRAFT_MOONRAKER_URL: "http://mini.craft:7125",
};

const problemsOf = (env: NodeJS.ProcessEnv): string => {
  try {
    loadConfig(env);
  } catch (err) {
    if (err instanceof ConfigError) return err.message;
    throw err;
  }
  throw new Error("La config aurait dû être refusée");
};

describe("loadConfig", () => {
  it("charge une config complète, avec toutes les machines", () => {
    const config = loadConfig(BASE_ENV, "1.2.3");
    expect(config.version).toBe("1.2.3");
    expect(Object.keys(config.machines)).toEqual([MachineId.MiniLab, MachineId.MiniGate, MachineId.MiniCraft]);
    expect(config.publicUrl).toBe("https://butler.example.org");
    expect(config.sessionKey).toHaveLength(32);
    expect(config.machines.minilab.host?.disks.map((disk) => disk.id)).toEqual(["systeme", "ssd"]);
    expect(config.machines.minilab.probeContainer).toBeNull();
    expect(config.machines.minilab.wireguard).toBeNull();
    expect(config.machines.minilab.moonraker).toBeNull();
    expect(config.machines.minigate.probeContainer).toBe("probe");
    expect(config.machines.minigate.wireguard?.container).toBe("wireguard");
    expect(config.machines.minicraft.docker).toBeNull();
  });

  it("liste tous les problèmes d'un coup", () => {
    const message = problemsOf({ ...BASE_ENV, DATABASE_URL: "", PORT: "abc", SESSION_KEY: "trop-courte" });
    expect(message).toContain("DATABASE_URL");
    expect(message).toContain("PORT");
    expect(message).toContain("SESSION_KEY");
  });
});

describe("parseDisks", () => {
  it("lit les paires libellé=chemin et signale les entrées mal écrites", () => {
    const problems: string[] = [];
    const disks = parseDisks("Carte SD=/host/sd,n'importe quoi,=/x,SSD=/host/ssd", (message) => problems.push(message));
    expect(disks).toEqual([
      { id: "carte-sd", label: "Carte SD", path: "/host/sd" },
      { id: "ssd", label: "SSD", path: "/host/ssd" },
    ]);
    expect(problems).toHaveLength(2);
  });
});
