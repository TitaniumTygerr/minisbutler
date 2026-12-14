import type { Series } from "../../../../../managers/metrics/types/series.ts";
import { SeriesResolution } from "../../../../../managers/metrics/types/series.ts";
import type { ChartDrawing } from "../types/chart-drawing.ts";
import { buildChartPaths } from "./build-chart-paths.ts";
import { downsample } from "./downsample.ts";
import { niceMax } from "./nice-max.ts";

const WIDTH = 600;
const HEIGHT = 120;
const MAX_POINTS = 240;
const NOMINAL_INTERVAL_MS: Record<SeriesResolution, number> = {
  [SeriesResolution.Raw]: 60_000,
  [SeriesResolution.FiveMinutes]: 300_000,
};

export const drawChart = (series: Series, max: number | null, from: Date, to: Date): ChartDrawing | null => {
  const { points: rawPoints, resolution } = series;
  const last = rawPoints.at(-1);
  if (!last) return null;

  const points = downsample(rawPoints, MAX_POINTS, from, to);
  const average = rawPoints.reduce((sum, p) => sum + p.value, 0) / rawPoints.length;
  const peak = Math.max(...rawPoints.map((p) => p.max));
  const yMax = max ?? niceMax(peak * 1.1);
  const bucketMs = (to.getTime() - from.getTime()) / MAX_POINTS;
  // Une mesure manquée ne coupe pas la courbe : il faut un trou de plus de trois intervalles attendus.
  const maxGapMs = 3 * Math.max(NOMINAL_INTERVAL_MS[resolution], rawPoints.length > MAX_POINTS ? bucketMs : 0);
  const { line, band } = buildChartPaths(points, { from, to, yMin: 0, yMax, width: WIDTH, height: HEIGHT, maxGapMs });

  return { width: WIDTH, height: HEIGHT, last: last.value, average, peak, yMax, line, band };
};
