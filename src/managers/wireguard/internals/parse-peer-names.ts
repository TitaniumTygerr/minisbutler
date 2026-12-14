/**
 * linuxserver/wireguard commente chaque bloc [Peer] par `# peer_<nom>`. On ne
 * lit que ces commentaires et les PublicKey : la clé privée du serveur ne sort
 * pas du conteneur.
 */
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
