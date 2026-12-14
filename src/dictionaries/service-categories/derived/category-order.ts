import { CATEGORY_LABELS } from "../service-categories-dictionary.ts";
import type { ServiceCategory } from "../types/service-category.ts";

export const CATEGORY_ORDER = Object.keys(CATEGORY_LABELS) as ServiceCategory[];
