import type { RequestUser } from "../../auth/types/request-user.ts";
import type { Machine } from "../../../../managers/machines/types/machine.ts";
import { PageLayout } from "../layouts/page-layout.tsx";

const REFRESH = "every 60s";

interface OverviewPageProps {
  user: RequestUser;
  machines: Machine[];
}

export const OverviewPage = ({ user, machines }: OverviewPageProps) => (
  <PageLayout title="Vue d'ensemble" user={user} active="overview">
    <div class="overview">
      <div class="machines">
        {machines.map((machine) => (
          <details
            open
            key={machine.id}
            id={`machine-${machine.id}`}
            class="machine-panel card"
            hx-get={`/panels/machines/${machine.id}`}
            hx-trigger={`load, ${REFRESH}`}
            hx-swap="innerHTML"
          >
            <summary class="panel-header loading">
              Chargement de {machine.definition.emoji} {machine.definition.label}…
            </summary>
          </details>
        ))}
      </div>
      <aside class="card journal">
        <h2>Journal</h2>
        <div hx-get="/panels/events" hx-trigger={`load, ${REFRESH}`} hx-swap="innerHTML">
          <p class="loading">Chargement…</p>
        </div>
      </aside>
    </div>
  </PageLayout>
);
