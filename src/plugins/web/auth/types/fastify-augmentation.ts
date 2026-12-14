import type { OAuth2Namespace } from "@fastify/oauth2";
import type { preHandlerAsyncHookHandler } from "fastify";
import type { Permission } from "../../../../dictionaries/permissions/types/permission.ts";
import type { DeniedResponse } from "./denied-response.ts";
import type { RequestUser } from "./request-user.ts";
import type { SessionUser } from "./session-user.ts";

declare module "fastify" {
  interface FastifyInstance {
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
