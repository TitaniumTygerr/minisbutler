import type { Core } from "./core.ts";

declare module "fastify" {
  interface FastifyInstance {
    core: Core;
  }
}
