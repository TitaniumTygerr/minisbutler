import type { PeerInfo } from "../../../../../commons/types/peer-info.ts";
import { formatRelative } from "../../../helpers/format-relative.ts";
import { StatusDot } from "../ui/status-dot.tsx";

export const VpnList = ({ peers }: { peers: PeerInfo[] }) => {
  const connected = peers.filter((p) => p.connected).length;
  return (
    <section class="category">
      <h3>
        🔒 VPN · {connected}/{peers.length} connecté(s)
      </h3>
      {peers.length === 0 ? (
        <p class="empty">Aucun peer connu pour l'instant.</p>
      ) : (
        <ul class="peers">
          {peers.map((peer) => (
            <li key={peer.publicKey} class="peer">
              <StatusDot level={peer.connected ? "ok" : "off"} label={peer.connected ? "connecté" : "déconnecté"} />
              <span>{peer.name}</span>
              <small>{peer.lastHandshake ? formatRelative(peer.lastHandshake) : "jamais connecté"}</small>
            </li>
          ))}
        </ul>
      )}
    </section>
  );
};
