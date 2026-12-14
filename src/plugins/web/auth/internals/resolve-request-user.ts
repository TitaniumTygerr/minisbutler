import type { FastifyRequest } from "fastify";
import type { UsersManager } from "../../../../managers/users/users-manager.ts";
import type { RequestUser } from "../types/request-user.ts";

export const resolveRequestUser = async (request: FastifyRequest, users: UsersManager): Promise<RequestUser | null> => {
  const sessionUser = request.session.get("user");
  if (!sessionUser) return null;
  return { ...sessionUser, role: await users.getRole(sessionUser.discordId) };
};
