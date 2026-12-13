import { ALL_MACHINES } from "../../dictionaries/machines-dictionary/derived/all-machines.ts";
import type { MachineId } from "../../dictionaries/machines-dictionary/types/machine-id.ts";
import { ConfigError } from "./internals/config-error.ts";
import { createEnvReader } from "./internals/create-env-reader.ts";
import { loadMachineConfig } from "./internals/load-machine-config.ts";
import { parseSessionKey } from "./internals/parse-session-key.ts";
import type { Config, MachineConfig } from "./types/config.ts";

export const loadConfig = (env: NodeJS.ProcessEnv = process.env, version = "dev"): Config => {
  const reader = createEnvReader(env);

  const port = Number(reader.optional("PORT", "9000"));
  if (!Number.isInteger(port) || port <= 0) reader.problem("PORT doit être un numéro de port");

  const config: Config = {
    version,
    port,
    publicUrl: reader.required("PUBLIC_URL").replace(/\/+$/, ""),
    logLevel: reader.optional("LOG_LEVEL", "info"),
    sessionKey: parseSessionKey(reader.required("SESSION_KEY"), reader.problem),
    databaseUrl: reader.required("DATABASE_URL"),
    discord: {
      ownerId: reader.required("DISCORD_OWNER_ID"),
      token: reader.required("DISCORD_TOKEN"),
      clientId: reader.required("DISCORD_CLIENT_ID"),
      clientSecret: reader.required("DISCORD_CLIENT_SECRET"),
    },
    machines: Object.fromEntries(ALL_MACHINES.map((id) => [id, loadMachineConfig(id, reader)])) as Record<MachineId, MachineConfig>,
  };

  if (reader.problems.length > 0) throw new ConfigError(reader.problems);
  return config;
};
