import type { SlashCommandStringOption } from "discord.js";
import { SlashCommandBuilder } from "discord.js";
import { ServiceAction } from "../../../../commons/types/service-action.ts";
import { Permission } from "../../../../dictionaries/permissions/types/permission.ts";
import { CommandName } from "./types/command-name.ts";
import type { CommandSpec } from "./types/command-spec.ts";

export const SERVICE_OPTION = "service";

const serviceOption = (description: string) => (option: SlashCommandStringOption) =>
  option.setName(SERVICE_OPTION).setDescription(description).setRequired(true).setAutocomplete(true);

const command = (name: CommandName, description: string) => new SlashCommandBuilder().setName(name).setDescription(description);

export const COMMAND_DEFINITIONS: Record<CommandName, CommandSpec> = {
  [CommandName.Overview]: {
    permission: Permission.ViewStatus,
    build: () => command(CommandName.Overview, "Vue d'ensemble : services, ressources, VPN et imprimante"),
  },
  [CommandName.Status]: {
    permission: Permission.ViewStatus,
    build: () => command(CommandName.Status, "État et santé de chaque service, par catégorie"),
  },
  [CommandName.Resources]: {
    permission: Permission.ViewStatus,
    build: () => command(CommandName.Resources, "CPU, RAM et température des machines et de leurs services"),
  },
  [CommandName.Start]: {
    permission: Permission.ControlServices,
    action: ServiceAction.Start,
    build: () => command(CommandName.Start, "Démarre un service").addStringOption(serviceOption("Le service à démarrer")),
  },
  [CommandName.Stop]: {
    permission: Permission.ControlServices,
    action: ServiceAction.Stop,
    build: () => command(CommandName.Stop, "Arrête un service").addStringOption(serviceOption("Le service à arrêter")),
  },
  [CommandName.Restart]: {
    permission: Permission.ControlServices,
    action: ServiceAction.Restart,
    build: () => command(CommandName.Restart, "Redémarre un service").addStringOption(serviceOption("Le service à redémarrer")),
  },
  [CommandName.Vpn]: {
    permission: Permission.ViewVpn,
    build: () => command(CommandName.Vpn, "Peers WireGuard actuellement connectés"),
  },
  [CommandName.MiniCraft]: {
    permission: Permission.ViewStatus,
    build: () => command(CommandName.MiniCraft, "État de l'imprimante 3D : Klipper, Mainsail, webcam, CPU et stockage"),
  },
};
