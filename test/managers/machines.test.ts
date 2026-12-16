import { describe, expect, it } from "vitest";
import type { HostOverview } from "../../src/commons/types/host-overview.ts";
import { readSnapshot } from "../../src/managers/machines/internals/read-snapshot.ts";
import type { Machine } from "../../src/managers/machines/types/machine.ts";

const HOST: HostOverview = { resources: null, temperatureC: 52, disks: [], bootedAt: null };

describe("readSnapshot", () => {
  it("garde l'erreur Docker sans perdre le reste du relevé", async () => {
    const machine = {
      host: { getOverview: async () => HOST },
      docker: { listServices: () => Promise.reject(new Error("connect ECONNREFUSED")) },
      moonraker: null,
    } as unknown as Machine;

    const snapshot = await readSnapshot(machine);

    expect(snapshot.services).toEqual({ error: "connect ECONNREFUSED" });
    expect(snapshot.host).toBe(HOST);
    expect(snapshot.printer).toBeNull();
  });
});
