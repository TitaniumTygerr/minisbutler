import { Type } from "@fastify/type-provider-typebox";
import type { TypeBoxTypeProvider } from "@fastify/type-provider-typebox";
import type { FastifyInstance } from "fastify";
import { UserFacingError } from "../../../commons/errors/user-facing-error.ts";
import { ActorChannel } from "../../../commons/types/actor.ts";
import { ServiceAction } from "../../../commons/types/service-action.ts";
import { DeniedResponse } from "../auth/types/denied-response.ts";
import { Permission } from "../../../dictionaries/permissions/types/permission.ts";
import { sendFragment } from "../helpers/send-fragment.ts";
import type { MachinePanelManager } from "../managers/machine-panel/machine-panel-manager.ts";
import { EventsList } from "../views/components/events/events-list.tsx";
import { MachinePanel } from "../views/components/machine-panel/machine-panel.tsx";

const JOURNAL_SIZE = 30;

const MachineParams = Type.Object({ machine: Type.String() });
const ActionParams = Type.Object({ machine: Type.String(), service: Type.String(), action: Type.Enum(ServiceAction) });

export const registerPanelsRoutes = (app: FastifyInstance, machinePanel: MachinePanelManager): void => {
  const web = app.withTypeProvider<TypeBoxTypeProvider>();
  const { core } = app;
  const canView = app.requirePermission(Permission.ViewStatus, DeniedResponse.Htmx);

  web.get("/panels/machines/:machine", { preHandler: canView, schema: { params: MachineParams } }, async (request, reply) => {
    const data = await machinePanel.load(request.params.machine, request.user!);
    return sendFragment(reply, <MachinePanel data={data} />);
  });

  web.get("/panels/events", { preHandler: canView }, async (_request, reply) => {
    const events = await core.events.list({ limit: JOURNAL_SIZE });
    return sendFragment(reply, <EventsList events={events} />);
  });

  web.post(
    "/actions/machines/:machine/services/:service/:action",
    { preHandler: app.requirePermission(Permission.ControlServices, DeniedResponse.Htmx), schema: { params: ActionParams } },
    async (request, reply) => {
      const { machine, service, action } = request.params;
      let actionError: string | null = null;
      try {
        await core.machines.controlService(machine, service, action, {
          channel: ActorChannel.Web,
          name: request.user!.username,
        });
      } catch (err) {
        if (!(err instanceof UserFacingError)) request.log.error({ err }, `Action ${action} sur ${machine}/${service} en échec`);
        actionError = err instanceof UserFacingError ? err.message : "L'action a échoué, regarde les logs.";
      }
      const data = await machinePanel.load(machine, request.user!, actionError);
      return sendFragment(reply, <MachinePanel data={data} />);
    },
  );
};
