import type { ServiceCategory } from "../types/service-category.ts";
import { CATEGORY_ORDER } from "./category-order.ts";

interface CategoryGroup<T> {
  category: ServiceCategory;
  items: T[];
}

export const groupByCategory = <T>(items: T[], categoryOf: (item: T) => ServiceCategory): CategoryGroup<T>[] => CATEGORY_ORDER.map((category) => ({
  category,
  items: items.filter((item) => categoryOf(item) === category),
})).filter((group) => group.items.length > 0);
