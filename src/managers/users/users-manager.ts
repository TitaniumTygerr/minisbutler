import { roleHasPermission } from "../../dictionaries/permissions/derived/role-has-permission.ts";
import { Permission } from "../../dictionaries/permissions/types/permission.ts";
import { Role } from "../../dictionaries/permissions/types/role.ts";
import type { DatabaseManager } from "../database/database-manager.ts";
import { rowToUser } from "./internals/row-to-user.ts";
import { upsertUser } from "./internals/upsert-user.ts";
import type { DiscordProfile } from "./types/discord-profile.ts";
import type { User } from "./types/user.ts";

export class UsersManager {
  private readonly database: DatabaseManager;
  private readonly ownerId: string;

  constructor(database: DatabaseManager, ownerId: string) {
    this.database = database;
    this.ownerId = ownerId;
  }

  recordLogin = (profile: DiscordProfile, at: Date = new Date()): Promise<void> =>
    upsertUser(this.database.db, profile, at);

  getRole = async (discordId: string): Promise<Role> => {
    if (discordId === this.ownerId) return Role.Owner;
    const user = await this.find(discordId);
    return user?.role ?? Role.Guest;
  };

  hasPermission = async (discordId: string, permission: Permission): Promise<boolean> =>
    roleHasPermission(await this.getRole(discordId), permission);

  get ownerDiscordId(): string {
    return this.ownerId;
  }

  listAlertRecipients = async (): Promise<string[]> => {
    const others = (await this.list())
      .filter((user) => user.discordId !== this.ownerId && roleHasPermission(user.role, Permission.ReceiveAlerts))
      .map((user) => user.discordId);
    return [this.ownerId, ...others];
  };

  private find = async (discordId: string): Promise<User | null> => {
    const row = await this.database.db.selectFrom("users").selectAll().where("discord_id", "=", discordId).executeTakeFirst();
    return row ? rowToUser(row, this.ownerId) : null;
  };

  private list = async (): Promise<User[]> => {
    const rows = await this.database.db.selectFrom("users").selectAll().orderBy("last_login_at", "desc").execute();
    return rows.map((row) => rowToUser(row, this.ownerId));
  };
}
