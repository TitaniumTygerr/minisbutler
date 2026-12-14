import { ServiceAction } from "../../../../../../commons/types/service-action.ts";
import type { ServiceStatus } from "../../../../../../commons/types/service-status.ts";

export const isRelevantFor = (service: ServiceStatus, action: ServiceAction): boolean => {
  const running = service.state === "running" || service.state === "restarting";
  switch (action) {
    case ServiceAction.Start:
      return !running;
    case ServiceAction.Stop:
      return running;
    case ServiceAction.Restart:
      return true;
  }
};
