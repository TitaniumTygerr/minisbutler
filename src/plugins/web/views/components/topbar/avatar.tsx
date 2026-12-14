import type { SessionUser } from "../../../auth/types/session-user.ts";

export const Avatar = ({ user }: { user: SessionUser }) => {
  const name = user.displayName ?? user.username;
  if (!user.avatar) {
    return (
      <span class="avatar avatar-initial" aria-hidden="true">
        {name.charAt(0).toUpperCase()}
      </span>
    );
  }
  return <img class="avatar" src={`https://cdn.discordapp.com/avatars/${user.discordId}/${user.avatar}.png?size=64`} alt="" width={32} height={32} />;
};
