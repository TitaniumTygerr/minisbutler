import type { FastifyError, FastifyReply, FastifyRequest } from "fastify";
import { UserFacingError } from "../../../commons/errors/user-facing-error.ts";
import { ErrorPage } from "../views/pages/error-page.tsx";
import { sendPage } from "../helpers/send-page.ts";

export const handleWebError = (error: FastifyError | Error, request: FastifyRequest, reply: FastifyReply): FastifyReply => {
  const known = error instanceof UserFacingError;
  if (!known) request.log.error({ err: error }, `Erreur sur ${request.method} ${request.url}`);
  reply.code(known ? error.statusCode : 500);
  return sendPage(reply, <ErrorPage user={request.user} message={known ? error.message : "Quelque chose s'est mal passé, regarde les logs."} />);
};
