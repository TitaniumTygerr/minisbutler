import type { Selectable } from "kysely";
import { parseRole } from "../../../dictionaries/permissions/derived/parse-role.ts";
import { Role } from "../../../dictionaries/permissions/types/role.ts";
import type { UsersTable } from "../../database/types/database.ts";
import type { User } from "../types/user.ts";

export const rowToUser = (row: Selectable<UsersTable>, ownerId: string): User => ({
  discordId: row.discord_id,
  username: row.username,
  displayName: row.display_name,
  avatar: row.avatar,
  role: row.discord_id === ownerId ? Role.Owner : (parseRole(row.role) ?? Role.Guest),
  createdAt: row.created_at,
  lastLoginAt: row.last_login_at,
});
