import type { SlashCommandBuilder, SlashCommandOptionsOnlyBuilder } from "discord.js";
import type { ServiceAction } from "../../../../../commons/types/service-action.ts";
import type { Permission } from "../../../../../dictionaries/permissions/types/permission.ts";

export interface CommandSpec {
  permission: Permission;
  action?: ServiceAction;
  build: () => SlashCommandBuilder | SlashCommandOptionsOnlyBuilder;
}
