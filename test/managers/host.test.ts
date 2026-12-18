import { mkdir, mkdtemp, writeFile } from "node:fs/promises";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { describe, expect, it } from "vitest";
import { sleep } from "../../src/commons/helpers/sleep.ts";
import { FilesManager } from "../../src/managers/files/files-manager.ts";
import { HostManager } from "../../src/managers/host/host-manager.ts";
import { computeCpuPercent } from "../../src/managers/host/internals/compute-cpu-percent.ts";
import { parseBootTime } from "../../src/managers/host/internals/parse-boot-time.ts";
import { parseCpuCount } from "../../src/managers/host/internals/parse-cpu-count.ts";
import { parseCpuTimes } from "../../src/managers/host/internals/parse-cpu-times.ts";
import { parseMeminfo } from "../../src/managers/host/internals/parse-meminfo.ts";

const PROC_STAT = `cpu  10132153 290696 3084719 46828483 16683 0 25195 0 0 0
cpu0 1393280 32966 572056 13343292 6130 0 17875 0 0 0
intr 1462898 0 0
ctxt 5414426
btime 1765443600
processes 26442
`;

describe("parseCpuTimes", () => {
  it("lit les compteurs de la ligne cpu agrégée", () => {
    expect(parseCpuTimes(PROC_STAT)).toEqual([10132153, 290696, 3084719, 46828483, 16683, 0, 25195, 0, 0, 0]);
  });

  it("renvoie null sans ligne cpu", () => {
    expect(parseCpuTimes("intr 0\n")).toBeNull();
  });
});

describe("parseCpuCount", () => {
  it("compte les lignes cpuN, sans la ligne agrégée", () => {
    expect(parseCpuCount(PROC_STAT)).toBe(1);
    expect(parseCpuCount(`cpu  1 2 3\ncpu0 1\ncpu1 1\ncpu2 1\ncpu3 1\n`)).toBe(4);
  });
});

describe("computeCpuPercent", () => {
  it("compte iowait comme du temps libre", () => {
    // 100 ticks écoulés : 30 occupés, 60 idle, 10 iowait.
    expect(computeCpuPercent([0, 0, 0, 0, 0], [20, 0, 10, 60, 10])).toBe(30);
  });

  it("vaut 0 si rien ne s'est écoulé", () => {
    expect(computeCpuPercent([1, 2, 3, 4, 5], [1, 2, 3, 4, 5])).toBe(0);
  });
});

describe("parseBootTime", () => {
  it("lit btime", () => {
    expect(parseBootTime(PROC_STAT)).toEqual(new Date(1765443600 * 1000));
  });

  it("renvoie null sans btime", () => {
    expect(parseBootTime("cpu 1 2 3\n")).toBeNull();
  });
});

describe("parseMeminfo", () => {
  it("lit MemTotal et MemAvailable en Mo", () => {
    const raw = "MemTotal:        7999104 kB\nMemFree:          512000 kB\nMemAvailable:    4096000 kB\n";
    expect(parseMeminfo(raw)).toEqual({ totalMB: 7812, availableMB: 4000 });
  });

  it("renvoie null s'il manque une valeur", () => {
    expect(parseMeminfo("MemTotal: 1024 kB\n")).toBeNull();
  });
});

describe("HostManager", () => {
  it("donne le CPU moyen depuis le boot, puis depuis le relevé précédent, réutilisé s'il date de moins de 500 ms", async () => {
    const root = await mkdtemp(join(tmpdir(), "host-"));
    await mkdir(join(root, "proc"));
    await writeFile(join(root, "proc/meminfo"), "MemTotal: 2048 kB\nMemAvailable: 1024 kB\n");
    const writeCpu = (busy: number, idle: number) => writeFile(join(root, "proc/stat"), `cpu  ${busy} 0 0 ${idle} 0\n`);
    const cpuPercent = async (host: HostManager) => (await host.getOverview()).resources?.cpuPercent;
    const host = new HostManager({ root, disks: [] }, new FilesManager(null));

    await writeCpu(100, 100);
    expect(await cpuPercent(host)).toBe(50);

    await sleep(550);
    await writeCpu(130, 170);
    expect(await cpuPercent(host)).toBe(30);

    await writeCpu(230, 170);
    expect(await cpuPercent(host)).toBe(30);
  });
});
