import { ServiceAction } from "../../../../../../commons/types/service-action.ts";
import { CommandName } from "../../../../dictionaries/command/types/command-name.ts";
import type { CommandHandler } from "../../types/command-handler.ts";
import { handleMiniCraft } from "./handle-minicraft.ts";
import { handleOverview } from "./handle-overview.ts";
import { handleResources } from "./handle-resources.ts";
import { handleServiceAction } from "./handle-service-action.ts";
import { handleStatus } from "./handle-status.ts";
import { handleVpn } from "./handle-vpn.ts";

export const COMMAND_HANDLERS: Record<CommandName, CommandHandler> = {
  [CommandName.Overview]: handleOverview,
  [CommandName.Status]: handleStatus,
  [CommandName.Resources]: handleResources,
  [CommandName.Start]: handleServiceAction(ServiceAction.Start),
  [CommandName.Stop]: handleServiceAction(ServiceAction.Stop),
  [CommandName.Restart]: handleServiceAction(ServiceAction.Restart),
  [CommandName.Vpn]: handleVpn,
  [CommandName.MiniCraft]: handleMiniCraft,
};

