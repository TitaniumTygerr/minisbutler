import Fastify from "fastify";
import fp from "fastify-plugin";
import { describe, expect, it } from "vitest";
import authPlugin, { LOGIN_PATH } from "../../../src/plugins/web/auth/auth-plugin.ts";
import type { Core } from "../../../src/core/types/core.ts";

const FORM_HEADERS = { "content-type": "application/x-www-form-urlencoded" };

const buildApp = async () => {
  const app = Fastify();
  const core = {
    config: {
      sessionKey: Buffer.alloc(32),
      publicUrl: "http://localhost:9000",
      discord: { clientId: "client", clientSecret: "secret" },
    },
  } as unknown as Core;
  await app.register(
    fp(
      async (instance) => {
        instance.decorate("core", core);
      },
      { name: "core" },
    ),
  );
  await app.register(authPlugin);
  return app;
};

describe("POST envoyés par le navigateur", () => {
  it("accepte la déconnexion d'un formulaire HTML", async () => {
    const app = await buildApp();
    const response = await app.inject({ method: "POST", url: "/auth/logout", headers: FORM_HEADERS, payload: "" });

    expect(response.statusCode).toBe(302);
    expect(response.headers.location).toBe(LOGIN_PATH);
  });

  it("accepte un POST htmx sans contenu dans un plugin enregistré ensuite", async () => {
    const app = await buildApp();
    await app.register(async (scope) => {
      scope.post("/actions/test", async () => "ok");
    });
    const response = await app.inject({ method: "POST", url: "/actions/test", headers: FORM_HEADERS, payload: "" });

    expect(response.statusCode).toBe(200);
  });
});
