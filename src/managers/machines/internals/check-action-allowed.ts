import { UserFacingError } from "../../../commons/errors/user-facing-error.ts";
import { ServiceAction } from "../../../commons/types/service-action.ts";
import type { ServiceStatus } from "../../../commons/types/service-status.ts";

export const checkActionAllowed = (service: ServiceStatus, action: ServiceAction): void => {
  const { label, controllable } = service.definition;
  if (!controllable) throw new UserFacingError(`${label} ne se pilote pas à distance.`, 403);

  const running = service.state === "running" || service.state === "restarting";
  if (action === ServiceAction.Start && running) throw new UserFacingError(`${label} tourne déjà.`, 409);
  if (action === ServiceAction.Stop && !running) throw new UserFacingError(`${label} est déjà arrêté.`, 409);
};
