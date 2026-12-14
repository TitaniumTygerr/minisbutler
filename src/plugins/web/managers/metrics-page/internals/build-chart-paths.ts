import type { SeriesPoint } from "../../../../../managers/metrics/types/series.ts";

interface ChartFrame {
  from: Date;
  to: Date;
  yMin: number;
  yMax: number;
  width: number;
  height: number;
  maxGapMs: number;
}

interface ChartPaths {
  line: string;
  band: string;
}

export const buildChartPaths = (points: SeriesPoint[], frame: ChartFrame): ChartPaths => {
  const span = frame.to.getTime() - frame.from.getTime() || 1;
  const range = frame.yMax - frame.yMin || 1;
  const x = (at: Date) => (((at.getTime() - frame.from.getTime()) / span) * frame.width).toFixed(1);
  const y = (value: number) => {
    const clamped = Math.min(frame.yMax, Math.max(frame.yMin, value));
    return (frame.height - ((clamped - frame.yMin) / range) * frame.height).toFixed(1);
  };

  const segments: SeriesPoint[][] = [];
  let current: SeriesPoint[] = [];
  for (const point of points) {
    const previous = current.at(-1);
    if (previous && point.at.getTime() - previous.at.getTime() > frame.maxGapMs) {
      segments.push(current);
      current = [];
    }
    current.push(point);
  }
  if (current.length > 0) segments.push(current);

  const line = segments.map((segment) => `M${segment.map((p) => `${x(p.at)},${y(p.value)}`).join("L")}`).join(" ");
  // Polygone SVG : on suit les max de gauche à droite, on revient par les min, Z le ferme.
  const band = segments
    .map((segment) => {
      const top = segment.map((p) => `${x(p.at)},${y(p.max)}`);
      const bottom = [...segment].reverse().map((p) => `${x(p.at)},${y(p.min)}`);
      return `M${[...top, ...bottom].join("L")}Z`;
    })
    .join(" ");

  return { line, band };
};
