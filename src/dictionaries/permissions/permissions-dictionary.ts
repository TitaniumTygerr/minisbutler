import { Permission } from "./types/permission.ts";
import { Role } from "./types/role.ts";

export const ROLE_PERMISSIONS: Record<Role, readonly Permission[]> = {
  [Role.Owner]: Object.values(Permission),
  [Role.Admin]: [Permission.ViewStatus, Permission.ViewVpn, Permission.ViewMetrics, Permission.ControlServices],
  [Role.Guest]: [],
};

export const ROLE_LABELS: Record<Role, string> = {
  [Role.Owner]: "Propriétaire",
  [Role.Admin]: "Admin",
  [Role.Guest]: "Invité",
};
