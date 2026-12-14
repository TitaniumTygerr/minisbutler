import type { Role } from "../../../dictionaries/permissions/types/role.ts";

export interface User {
  discordId: string;
  role: Role;
}
