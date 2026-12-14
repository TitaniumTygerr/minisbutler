import type { SeriesPoint } from "../../../../../managers/metrics/types/series.ts";

/** Découpe [from, to] en maxPoints tranches égales et garde, par tranche, la moyenne, le min et le max des points qui y tombent. Une tranche sans point reste un trou. */
export const downsample = (points: SeriesPoint[], maxPoints: number, from: Date, to: Date): SeriesPoint[] => {
  if (points.length <= maxPoints) return points;

  const span = to.getTime() - from.getTime();
  const bucketMs = span / maxPoints;
  const buckets = new Map<number, SeriesPoint[]>();
  for (const point of points) {
    const index = Math.min(maxPoints - 1, Math.max(0, Math.floor((point.at.getTime() - from.getTime()) / bucketMs)));
    const bucket = buckets.get(index);
    if (bucket) bucket.push(point);
    else buckets.set(index, [point]);
  }

  return [...buckets.entries()]
    .sort(([a], [b]) => a - b)
    .map(([index, bucket]) => ({
      at: new Date(from.getTime() + (index + 0.5) * bucketMs),
      value: bucket.reduce((sum, p) => sum + p.value, 0) / bucket.length,
      min: Math.min(...bucket.map((p) => p.min)),
      max: Math.max(...bucket.map((p) => p.max)),
    }));
};
