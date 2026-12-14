import { COMMAND_DEFINITIONS } from "../command-dictionary.ts";

export const buildSlashCommands = () =>
  Object.values(COMMAND_DEFINITIONS).map((spec) => spec.build().toJSON());
