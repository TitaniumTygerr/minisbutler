import type { ServiceCategory } from "../../dictionaries/service-categories/types/service-category.ts";

export interface ServiceDefinition {
  id: string;
  containerName: string;
  label: string;
  emoji: string;
  category: ServiceCategory;
  controllable: boolean;
}
