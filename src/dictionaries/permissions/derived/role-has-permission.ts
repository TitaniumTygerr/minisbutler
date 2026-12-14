import { ROLE_PERMISSIONS } from "../permissions-dictionary.ts";
import type { Permission } from "../types/permission.ts";
import type { Role } from "../types/role.ts";

export const roleHasPermission = (role: Role, permission: Permission): boolean =>
  ROLE_PERMISSIONS[role].includes(permission);
