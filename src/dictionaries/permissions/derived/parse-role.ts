import { Role } from "../types/role.ts";

const ROLES = new Set<string>(Object.values(Role));

export const parseRole = (value: string): Role | null => ROLES.has(value) ? (value as Role) : null;
