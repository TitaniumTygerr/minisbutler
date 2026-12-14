import type { Role } from "../../../../dictionaries/permissions/types/role.ts";
import type { SessionUser } from "./session-user.ts";

export interface RequestUser extends SessionUser {
  role: Role;
}
