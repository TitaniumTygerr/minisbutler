import { describe, expect, it } from "vitest";
import type { SeriesPoint } from "../../../src/managers/metrics/types/series.ts";
import { buildChartPaths } from "../../../src/plugins/web/managers/metrics-page/internals/build-chart-paths.ts";
import { downsample } from "../../../src/plugins/web/managers/metrics-page/internals/downsample.ts";
import { niceMax } from "../../../src/plugins/web/managers/metrics-page/internals/nice-max.ts";

const from = new Date("2026-12-11T00:00:00Z");
const to = new Date("2026-12-11T01:00:00Z");
const point = (minutes: number, value: number, min = value, max = value): SeriesPoint => ({
  at: new Date(from.getTime() + minutes * 60_000),
  value,
  min,
  max,
});

describe("downsample", () => {
  it("laisse une série courte intacte", () => {
    const points = [point(0, 1), point(30, 2)];
    expect(downsample(points, 10, from, to)).toBe(points);
  });

  it("regroupe en tranches égales avec moyenne, min et max", () => {
    const points = [point(0, 10, 8, 12), point(10, 20, 15, 30), point(40, 50), point(50, 70)];
    expect(downsample(points, 2, from, to)).toEqual([
      { at: new Date(from.getTime() + 15 * 60_000), value: 15, min: 8, max: 30 },
      { at: new Date(from.getTime() + 45 * 60_000), value: 60, min: 50, max: 70 },
    ]);
  });
});

describe("buildChartPaths", () => {
  const frame = { from, to, yMin: 0, yMax: 100, width: 600, height: 100, maxGapMs: 10 * 60_000 };

  it("trace la courbe et la zone min–max", () => {
    const paths = buildChartPaths([point(0, 50, 40, 60), point(60, 100)], { ...frame, maxGapMs: 2 * 3_600_000 });
    expect(paths.line).toBe("M0.0,50.0L600.0,0.0");
    expect(paths.band).toBe("M0.0,40.0L600.0,0.0L600.0,0.0L0.0,60.0Z");
  });

  it("coupe la courbe aux trous de mesure", () => {
    const paths = buildChartPaths([point(0, 0), point(5, 0), point(30, 0), point(35, 0)], frame);
    expect(paths.line.split("M")).toHaveLength(3);
  });

  it("borne les valeurs hors échelle", () => {
    expect(buildChartPaths([point(0, 250)], frame).line).toBe("M0.0,0.0");
  });
});

describe("niceMax", () => {
  it("arrondit au palier rond supérieur", () => {
    expect(niceMax(0)).toBe(1);
    expect(niceMax(7)).toBe(10);
    expect(niceMax(12)).toBe(20);
    expect(niceMax(23)).toBe(25);
    expect(niceMax(42)).toBe(50);
    expect(niceMax(100)).toBe(100);
    expect(niceMax(1800)).toBe(2000);
  });
});
