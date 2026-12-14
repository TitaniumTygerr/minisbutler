import type { OAuth2Namespace } from "@fastify/oauth2";
import type { preHandlerAsyncHookHandler } from "fastify";
import type { Permission } from "../../dictionaries/permissions/types/permission.ts";
import type { DeniedResponse } from "../auth/types/denied-response.ts";
import type { RequestUser } from "../auth/types/request-user.ts";
import type { SessionUser } from "../auth/types/session-user.ts";
import type { Core } from "./core.ts";

declare module "fastify" {
  interface FastifyInstance {
    core: Core;
    discordOAuth2: OAuth2Namespace;
    requirePermission: (permission: Permission | null, denied: DeniedResponse) => preHandlerAsyncHookHandler;
  }

  interface FastifyRequest {
    user: RequestUser | null;
  }
}

declare module "@fastify/secure-session" {
  interface SessionData {
    user: SessionUser;
  }
}
