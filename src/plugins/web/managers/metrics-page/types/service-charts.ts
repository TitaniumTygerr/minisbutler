import type { ServiceCategory } from "../../../../../dictionaries/service-categories/types/service-category.ts";
import type { DrawnChart } from "./drawn-chart.ts";

export interface ServiceCharts {
  label: string;
  emoji: string;
  category: ServiceCategory;
  cpu: DrawnChart;
  memory: DrawnChart;
}
