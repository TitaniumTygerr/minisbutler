import { describe, expect, it } from "vitest";
import { computeCpuPercent } from "../../src/managers/host/internals/compute-cpu-percent.ts";
import { parseBootTime } from "../../src/managers/host/internals/parse-boot-time.ts";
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
