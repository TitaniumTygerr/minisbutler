import { readFileSync } from "node:fs";
import { buildServer } from "./build-server.ts";
import { ConfigError } from "./core/config/internals/config-error.ts";
import { loadConfig } from "./core/config/load-config.ts";
import type { Config } from "./core/config/types/config.ts";

const { version } = JSON.parse(readFileSync(new URL("../package.json", import.meta.url), "utf8")) as { version: string };

let config: Config;
try {
  config = loadConfig(process.env, version);
} catch (err) {
  if (err instanceof ConfigError) {
    console.error(err.message);
    process.exit(1);
  }
  throw err;
}

const app = await buildServer(config);

for (const signal of ["SIGINT", "SIGTERM"] as const) {
  process.once(signal, () => {
    app.log.info(`${signal} reçu, arrêt en cours…`);
    app.close().then(
      () => process.exit(0),
      (err: unknown) => {
        app.log.error({ err }, "Arrêt en erreur");
        process.exit(1);
      },
    );
  });
}

process.on("unhandledRejection", (err) => app.log.error({ err }, "Promesse rejetée non gérée"));

await app.listen({ host: "0.0.0.0", port: config.port });
