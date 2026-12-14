import type { FastifyInstance } from "fastify";
import Fastify, { LogController } from "fastify";
import type { Config } from "./core/config/types/config.ts";
import corePlugin from "./core/core-plugin.ts";
import discordPlugin from "./plugins/discord/discord-plugin.ts";
import webPlugin from "./plugins/web/web-plugin.ts";

export const buildServer = async (config: Config): Promise<FastifyInstance> => {
  const app = Fastify({
    logger: {
      level: config.logLevel,
      transport: { target: "pino-pretty", options: { translateTime: "SYS:dd/mm HH:MM:ss", ignore: "pid,hostname" } },
    },
    trustProxy: true,
    logController: new LogController({ disableRequestLogging: true }),
  });

  await app.register(corePlugin, { config });
  app.get("/health", async () => ({ status: "ok", version: config.version }));

  await app.register(webPlugin);
  await app.register(discordPlugin);

  return app;
};
