import { ServiceCategory } from "../types/service-category.ts";

const CATEGORIES = new Set<string>(Object.values(ServiceCategory));

export const parseServiceCategory = (value: string | undefined): ServiceCategory =>
  value !== undefined && CATEGORIES.has(value) ? (value as ServiceCategory) : ServiceCategory.Other;
