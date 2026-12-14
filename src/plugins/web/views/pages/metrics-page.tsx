import type { RequestUser } from "../../auth/types/request-user.ts";
import { groupByCategory } from "../../../../dictionaries/service-categories/derived/group-by-category.ts";
import { CATEGORY_LABELS } from "../../../../dictionaries/service-categories/service-categories-dictionary.ts";
import { METRICS_RANGES } from "../../dictionaries/metrics-range/metrics-range-dictionary.ts";
import { MetricsRange } from "../../dictionaries/metrics-range/types/metrics-range.ts";
import type { MetricsPageData } from "../../managers/metrics-page/types/metrics-page-data.ts";
import { LineChart } from "../components/metrics/line-chart.tsx";
import { PageLayout } from "../layouts/page-layout.tsx";

export const MetricsPage = ({ user, data }: { user: RequestUser; data: MetricsPageData }) => {
  const { machine, from, to } = data;
  const link = (machineId: string, range: MetricsRange) => `/metrics?machine=${machineId}&range=${range}`;

  return (
    <PageLayout title="Métriques" user={user} active="metrics">
      <div class="toolbar">
        <nav class="segmented" aria-label="Machine">
          {data.machines.map((m) => (
            <a key={m.id} href={link(m.id, data.range)} aria-current={m.id === machine.id ? "page" : undefined}>
              {m.definition.emoji} {m.definition.label}
            </a>
          ))}
        </nav>
        <nav class="segmented" aria-label="Période">
          {Object.values(MetricsRange).map((range) => (
            <a key={range} href={link(machine.id, range)} aria-current={range === data.range ? "page" : undefined}>
              {METRICS_RANGES[range].label}
            </a>
          ))}
        </nav>
      </div>

      <section class="card">
        <h2>
          {machine.definition.emoji} {machine.definition.label}
        </h2>
        {data.machineCharts.length === 0 && data.diskCharts.length === 0 ? (
          <p class="empty">Cette machine n'a pas de mesures d'hôte.</p>
        ) : (
          <div class="charts">
            {[...data.machineCharts, ...data.diskCharts].map((chart) => (
              <LineChart key={chart.title} chart={chart} from={from} to={to} />
            ))}
          </div>
        )}
      </section>

      {data.serviceCharts.length > 0 && (
        <section class="card">
          <h2>Services</h2>
          <div class="categories">
            {groupByCategory(data.serviceCharts, (service) => service.category).map(({ category, items }) => (
              <section key={category} class="category">
                <h3>{CATEGORY_LABELS[category]}</h3>
                <div class="service-charts">
                  {items.map((service) => (
                    <div key={service.label} class="service-chart">
                      <h3>
                        <span aria-hidden="true">{service.emoji}</span> {service.label}
                      </h3>
                      <LineChart chart={service.cpu} from={from} to={to} compact />
                      <LineChart chart={service.memory} from={from} to={to} compact />
                    </div>
                  ))}
                </div>
              </section>
            ))}
          </div>
        </section>
      )}
    </PageLayout>
  );
};
