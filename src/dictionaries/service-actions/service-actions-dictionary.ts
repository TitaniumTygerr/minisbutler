import { ServiceAction } from "../../commons/types/service-action.ts";

export const ACTION_VERBS: Record<ServiceAction, string> = {
  [ServiceAction.Start]: "démarré",
  [ServiceAction.Stop]: "arrêté",
  [ServiceAction.Restart]: "redémarré",
};
