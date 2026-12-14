import { createRequire } from "node:module";
import { dirname } from "node:path";
import { fileURLToPath } from "node:url";
import fastifyStatic from "@fastify/static";
import type { FastifyInstance } from "fastify";
import fp from "fastify-plugin";
import authPlugin from "./auth/auth-plugin.ts";
import { handleWebError } from "./internals/handle-web-error.tsx";
import { MachinePanelManager } from "./managers/machine-panel/machine-panel-manager.ts";
import { MetricsPageManager } from "./managers/metrics-page/metrics-page-manager.ts";
import { registerPagesRoutes } from "./routes/pages-routes.tsx";
import { registerPanelsRoutes } from "./routes/panels-routes.tsx";

const PUBLIC_DIR = fileURLToPath(new URL("../../../public/", import.meta.url));
const HTMX_DIR = dirname(createRequire(import.meta.url).resolve("htmx.org/dist/htmx.min.js"));

const webPlugin = async (app: FastifyInstance): Promise<void> => {
  await app.register(authPlugin);
  await app.register(fastifyStatic, {
    root: [PUBLIC_DIR, HTMX_DIR],
    prefix: "/assets/",
    maxAge: "1h",
  });

  const metricsPage = new MetricsPageManager(app.core);
  const machinePanel = new MachinePanelManager(app.core);

  await app.register(async (scope) => {
    scope.setErrorHandler(handleWebError);
    registerPagesRoutes(scope, metricsPage);
    registerPanelsRoutes(scope, machinePanel);
  });
};

export default fp(webPlugin, { name: "web", dependencies: ["core"] });
