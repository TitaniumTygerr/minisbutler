import type { ServiceOverview } from "../../../../../commons/types/service-overview.ts";
import { groupByCategory } from "../../../../../dictionaries/service-categories/derived/group-by-category.ts";
import { CATEGORY_LABELS } from "../../../../../dictionaries/service-categories/service-categories-dictionary.ts";
import { DockerServiceRow } from "./docker-service-row.tsx";

interface ServicesListProps {
  services: ServiceOverview[];
  canControl: boolean;
}

export const ServicesList = ({ services, canControl }: ServicesListProps) => {
  if (services.length === 0) {
    return <p class="empty">Aucun conteneur ne porte le label minilab.service.</p>;
  }
  return (
    <div class="categories">
      {groupByCategory(services, (s) => s.definition.category).map(({ category, items }) => (
        <section key={category} class="category">
          <h3>{CATEGORY_LABELS[category]}</h3>
          <ul class="services">
            {items.map((service) => (
              <DockerServiceRow key={service.definition.id} service={service} canControl={canControl} />
            ))}
          </ul>
        </section>
      ))}
    </div>
  );
};
