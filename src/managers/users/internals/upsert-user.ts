import type { Kysely } from "kysely";
import type { Database } from "../../database/types/database.ts";
import type { DiscordProfile } from "../types/discord-profile.ts";

export const upsertUser = async (db: Kysely<Database>, profile: DiscordProfile, loggedInAt: Date): Promise<void> => {
  const values = {
    username: profile.username,
    display_name: profile.global_name,
    avatar: profile.avatar,
    last_login_at: loggedInAt,
  };
  await db
    .insertInto("users")
    .values({ discord_id: profile.id, ...values })
    .onDuplicateKeyUpdate(values)
    .execute();
};
