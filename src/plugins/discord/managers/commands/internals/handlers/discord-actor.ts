import type { User } from "discord.js";
import type { Actor } from "../../../../../../commons/types/actor.ts";
import { ActorChannel } from "../../../../../../commons/types/actor.ts";

export const discordActor = (user: User): Actor =>
  ({ channel: ActorChannel.Discord, name: user.globalName ?? user.username });
