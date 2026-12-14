import { Type } from "@fastify/type-provider-typebox";
import type { TypeBoxTypeProvider } from "@fastify/type-provider-typebox";
import type { FastifyInstance } from "fastify";
import { LOGIN_PATH, NO_ACCESS_PATH } from "../auth/auth-plugin.ts";
import { DeniedResponse } from "../auth/types/denied-response.ts";
import { Permission } from "../../../dictionaries/permissions/types/permission.ts";
import { parseMetricsRange } from "../dictionaries/metrics-range/derived/parse-metrics-range.ts";
import { sendPage } from "../helpers/send-page.ts";
import type { MetricsPageManager } from "../managers/metrics-page/metrics-page-manager.ts";
import { LoginPage } from "../views/pages/login-page.tsx";
import { MetricsPage } from "../views/pages/metrics-page.tsx";
import { NoAccessPage } from "../views/pages/no-access-page.tsx";
import { OverviewPage } from "../views/pages/overview-page.tsx";

const MetricsQuery = Type.Object({ machine: Type.Optional(Type.String()), range: Type.Optional(Type.String()) });

export const registerPagesRoutes = (app: FastifyInstance, metricsPage: MetricsPageManager): void => {
  const web = app.withTypeProvider<TypeBoxTypeProvider>();
  const { core } = app;

  web.get(LOGIN_PATH, async (request, reply) => {
    if (request.session.get("user")) return reply.redirect("/");
    return sendPage(reply, <LoginPage error={false} />);
  });

  web.get(NO_ACCESS_PATH, { preHandler: app.requirePermission(null, DeniedResponse.Redirect) }, async (request, reply) =>
    sendPage(reply, <NoAccessPage user={request.user!} />),
  );

  web.get("/", { preHandler: app.requirePermission(Permission.ViewStatus, DeniedResponse.Redirect) }, async (request, reply) =>
    sendPage(reply, <OverviewPage user={request.user!} machines={core.machines.list()} />),
  );

  web.get(
    "/metrics",
    { preHandler: app.requirePermission(Permission.ViewMetrics, DeniedResponse.Redirect), schema: { querystring: MetricsQuery } },
    async (request, reply) => {
      const data = await metricsPage.load(request.query.machine, parseMetricsRange(request.query.range));
      return sendPage(reply, <MetricsPage user={request.user!} data={data} />);
    },
  );
};
