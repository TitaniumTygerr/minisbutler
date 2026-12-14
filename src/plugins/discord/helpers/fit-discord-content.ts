const DISCORD_CONTENT_LIMIT = 2000;

const TRUNCATED_NOTICE = "\n-# … message tronqué";

/** Discord compte en unités UTF-16, comme `String.length`. */
export const fitDiscordContent = (content: string, limit = DISCORD_CONTENT_LIMIT): string => {
  if (content.length <= limit) return content;

  const budget = limit - TRUNCATED_NOTICE.length;
  const kept: string[] = [];
  let used = 0;
  for (const line of content.split("\n")) {
    const cost = line.length + 1;
    if (used + cost > budget) break;
    kept.push(line);
    used += cost;
  }
  return kept.join("\n") + TRUNCATED_NOTICE;
};
