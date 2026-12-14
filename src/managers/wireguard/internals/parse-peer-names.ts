/** linuxserver/wireguard nomme chaque peer par un commentaire `# peer_<nom>` au-dessus de son bloc [Peer]. */
export const parsePeerNames = (config: string): Map<string, string> => {
  const names = new Map<string, string>();
  let currentName: string | null = null;

  for (const line of config.split("\n").map((l) => l.trim())) {
    const comment = /^#\s*peer_(.+)$/.exec(line);
    if (comment?.[1]) {
      currentName = comment[1].trim();
      continue;
    }
    const key = /^PublicKey\s*=\s*([A-Za-z0-9+/]{43}=)$/.exec(line);
    if (key?.[1] && currentName) {
      names.set(key[1], currentName);
      currentName = null;
    }
  }
  return names;
};
