import fastifyCookie from "@fastify/cookie";
import fastifyFormbody from "@fastify/formbody";
import { fastifyOauth2 } from "@fastify/oauth2";
import fastifySecureSession from "@fastify/secure-session";
import type { FastifyInstance } from "fastify";
import fp from "fastify-plugin";
import { roleHasPermission } from "../../../dictionaries/permissions/derived/role-has-permission.ts";
import type { Permission } from "../../../dictionaries/permissions/types/permission.ts";
import { fetchDiscordProfile } from "./internals/fetch-discord-profile.ts";
import { resolveRequestUser } from "./internals/resolve-request-user.ts";
import { DeniedResponse } from "./types/denied-response.ts";
import "./types/fastify-augmentation.ts";

const SESSION_DAYS = 30;
export const LOGIN_PATH = "/login";
export const NO_ACCESS_PATH = "/no-access";

const authPlugin = async (app: FastifyInstance): Promise<void> => {
  const { config, users } = app.core;
  const { clientId, clientSecret } = config.discord;

  await app.register(fastifyFormbody);
  await app.register(fastifyCookie);
  await app.register(fastifySecureSession, {
    key: config.sessionKey,
    cookieName: "minisbutler_session",
    expiry: SESSION_DAYS * 24 * 3600,
    cookie: { path: "/", httpOnly: true, sameSite: "lax", secure: "auto", maxAge: SESSION_DAYS * 24 * 3600 },
  });
  await app.register(fastifyOauth2, {
    name: "discordOAuth2",
    scope: ["identify"],
    credentials: {
      client: { id: clientId, secret: clientSecret },
      auth: fastifyOauth2.DISCORD_CONFIGURATION,
    },
    startRedirectPath: "/auth/discord",
    callbackUri: `${config.publicUrl}/auth/discord/callback`,
  });

  app.decorateRequest("user", null);

  app.get("/auth/discord/callback", async (request, reply) => {
    const { token } = await app.discordOAuth2.getAccessTokenFromAuthorizationCodeFlow(request, reply);
    const profile = await fetchDiscordProfile(token.access_token);
    await users.recordLogin(profile);

    request.session.set("user", {
      discordId: profile.id,
      username: profile.username,
      displayName: profile.global_name,
      avatar: profile.avatar,
    });
    request.log.info(`Connexion de ${profile.username} (${profile.id})`);
    return reply.redirect("/");
  });

  app.post("/auth/logout", async (request, reply) => {
    request.session.delete();
    return reply.redirect(LOGIN_PATH);
  });

  app.decorate("requirePermission", (permission: Permission | null, denied: DeniedResponse) => {
    return async (request, reply) => {
      const user = await resolveRequestUser(request, users);
      const refuse = (path: string) => {
        switch (denied) {
          case DeniedResponse.Htmx:
            return reply.header("HX-Redirect", path).code(200).send("");
          case DeniedResponse.Redirect:
            return reply.redirect(path);
        }
      };

      if (!user) return refuse(LOGIN_PATH);
      if (permission !== null && !roleHasPermission(user.role, permission)) return refuse(NO_ACCESS_PATH);
      request.user = user;
    };
  });
};

export default fp(authPlugin, { name: "auth", dependencies: ["core"] });
