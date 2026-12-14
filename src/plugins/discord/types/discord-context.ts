import type { FastifyBaseLogger } from "fastify";
import type { Core } from "../../../core/types/core.ts";

export interface DiscordContext {
  core: Core;
  logger: FastifyBaseLogger;
}
