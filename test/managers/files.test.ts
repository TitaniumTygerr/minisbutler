import { describe, expect, it } from "vitest";
import type { DockerManager } from "../../src/managers/docker/docker-manager.ts";
import { FilesManager } from "../../src/managers/files/files-manager.ts";
import { parseStatfs } from "../../src/managers/files/internals/parse-statfs.ts";

describe("parseStatfs", () => {
  it("lit la sortie de stat -f", () => {
    expect(parseStatfs("4096 4067460 4059530 4059530\n")).toEqual({ bsize: 4096, blocks: 4067460, bfree: 4059530, bavail: 4059530 });
  });

  it("refuse une sortie inattendue", () => {
    expect(() => parseStatfs("stat: can't read '/host/system'")).toThrow();
    expect(() => parseStatfs("4096 100")).toThrow();
  });
});

describe("FilesManager", () => {
  it("lit les fichiers et les disques dans la sonde quand la machine en a une", async () => {
    const calls: string[][] = [];
    const docker = {
      exec: async (container: string, cmd: string[]) => {
        calls.push([container, ...cmd]);
        return cmd[0] === "cat" ? "btime 1765443600\n" : "4096 100 40 30\n";
      },
    } as unknown as DockerManager;
    const files = new FilesManager({ docker, container: "probe" });

    expect(await files.read("/host/proc/stat")).toBe("btime 1765443600\n");
    expect(await files.statfs("/host/system")).toEqual({ bsize: 4096, blocks: 100, bfree: 40, bavail: 30 });
    expect(calls).toEqual([
      ["probe", "cat", "/host/proc/stat"],
      ["probe", "stat", "-f", "-c", "%S %b %f %a", "/host/system"],
    ]);
  });
});
