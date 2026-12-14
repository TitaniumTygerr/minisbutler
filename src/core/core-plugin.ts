import type { FastifyInstance } from "fastify";
import fp from "fastify-plugin";
import { createEvent } from "../dictionaries/events/derived/create-event.ts";
import { EventKind } from "../dictionaries/events/types/event-kind.ts";
import type { Config } from "./config/types/config.ts";
import { createCore } from "./create-core.ts";
import "./types/fastify-augmentation.ts";

interface CorePluginOptions {
  config: Config;
}

const corePlugin = async (app: FastifyInstance, options: CorePluginOptions): Promise<void> => {
  const core = await createCore(options.config, app.log);
  app.decorate("core", core);

  app.addHook("onReady", async () => {
    await core.monitoring.start();
    await core.events.emit(createEvent(EventKind.ButlerStarted, null, "", { version: core.config.version }));
  });

  app.addHook("onClose", async () => {
    core.monitoring.stop();
    await core.database.destroy();
  });
};

export default fp(corePlugin, { name: "core" });
