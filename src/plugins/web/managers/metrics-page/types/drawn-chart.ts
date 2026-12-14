import type { ChartDrawing } from "./chart-drawing.ts";

export interface DrawnChart {
  title: string;
  unit: string;
  drawing: ChartDrawing | null;
}
