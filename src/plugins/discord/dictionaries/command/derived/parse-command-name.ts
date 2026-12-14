import { CommandName } from "../types/command-name.ts";

const COMMAND_NAMES = new Set<string>(Object.values(CommandName));

export const parseCommandName = (value: string): CommandName | null =>
  COMMAND_NAMES.has(value) ? (value as CommandName) : null;
