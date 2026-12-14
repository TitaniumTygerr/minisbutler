import type { DiscordProfile } from "../../../../managers/users/types/discord-profile.ts";

const DISCORD_ME_URL = "https://discord.com/api/v10/users/@me";

export const fetchDiscordProfile = async (accessToken: string): Promise<DiscordProfile> => {
  const res = await fetch(DISCORD_ME_URL, {
    headers: { Authorization: `Bearer ${accessToken}` },
    signal: AbortSignal.timeout(10_000),
  });
  if (!res.ok) throw new Error(`Discord a refusé la lecture du profil (HTTP ${res.status})`);
  return (await res.json()) as DiscordProfile;
};
