import type { Role } from "../../../dictionaries/permissions/types/role.ts";

export interface User {
  discordId: string;
  username: string;
  displayName: string | null;
  avatar: string | null;
  role: Role;
  createdAt: Date;
  lastLoginAt: Date | null;
}
