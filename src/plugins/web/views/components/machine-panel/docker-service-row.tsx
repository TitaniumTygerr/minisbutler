import { formatMem } from "../../../../../commons/helpers/format-mem.ts";
import { ServiceAction } from "../../../../../commons/types/service-action.ts";
import type { ServiceOverview } from "../../../../../commons/types/service-overview.ts";
import { formatNumber } from "../../../helpers/format-number.ts";
import type { IconName } from "../ui/icon.tsx";
import { Icon } from "../ui/icon.tsx";
import { dockerServiceLevel } from "./docker-service-level.ts";
import { ServiceRow } from "./service-row.tsx";

const ACTION_LABELS: Record<ServiceAction, string> = {
  [ServiceAction.Start]: "Démarrer",
  [ServiceAction.Stop]: "Arrêter",
  [ServiceAction.Restart]: "Redémarrer",
};

const ACTION_ICONS: Record<ServiceAction, IconName> = {
  [ServiceAction.Start]: "play",
  [ServiceAction.Stop]: "pause",
  [ServiceAction.Restart]: "restart",
};

interface DockerServiceRowProps {
  service: ServiceOverview;
  canControl: boolean;
}

export const DockerServiceRow = ({ service, canControl }: DockerServiceRowProps) => {
  const { id, label, emoji, controllable } = service.definition;
  const status = dockerServiceLevel(service);
  const running = service.state === "running" || service.state === "restarting";
  const actions = canControl && controllable ? (running ? [ServiceAction.Restart, ServiceAction.Stop] : [ServiceAction.Start]) : [];

  const buttons = actions.map((action) => (
    <button
      key={action}
      type="button"
      class={`button icon-button ${action === ServiceAction.Stop ? "danger" : ""}`}
      title={`${ACTION_LABELS[action]} ${label}`}
      aria-label={`${ACTION_LABELS[action]} ${label}`}
      hx-post={`/actions/machines/${service.machine}/services/${id}/${action}`}
      hx-target="closest .machine-panel"
      hx-swap="innerHTML"
      hx-disabled-elt="this"
      hx-confirm={action === ServiceAction.Start ? undefined : `${ACTION_LABELS[action]} ${label} ?`}
    >
      <Icon name={ACTION_ICONS[action]} />
    </button>
  ));

  return (
    <ServiceRow
      emoji={emoji}
      label={label}
      level={status.level}
      text={status.text}
      meta={
        <>
          {service.usage && (
            <span>
              CPU {formatNumber(service.usage.cpuPercent)} % · RAM {formatMem(service.usage.memUsageMB)}
            </span>
          )}
          {service.restartCount > 0 && <span title="Redémarrages Docker">🔁 {service.restartCount}</span>}
        </>
      }
      actions={buttons.length > 0 ? buttons : undefined}
    />
  );
};
