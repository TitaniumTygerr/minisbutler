import { describe, expect, it } from "vitest";
import { changedHandshakes } from "../../src/managers/wireguard/internals/changed-handshakes.ts";
import { createWireGuardState } from "../../src/managers/wireguard/internals/create-wireguard-state.ts";
import { diffHandshakes } from "../../src/managers/wireguard/internals/diff-handshakes.ts";
import { listPeers } from "../../src/managers/wireguard/internals/list-peers.ts";
import { parseHandshakes } from "../../src/managers/wireguard/internals/parse-handshakes.ts";
import { parsePeerNames } from "../../src/managers/wireguard/internals/parse-peer-names.ts";
import type { WireGuardState } from "../../src/managers/wireguard/types/wireguard-state.ts";

const KEY_A = "abcdefghijklmnopqrstuvwxyzABCDEFGHIJKLMNOPQ=";
const KEY_B = "0123456789+/0123456789+/0123456789+/0123456=";
const NOW = 1_000_000;

const stateWith = (
  names: [string, string][],
  connected: string[] = [],
  seen: [string, number][] = [],
  restored: [string, number][] = [],
): WireGuardState => ({
  peerNames: new Map(names),
  connectedPeers: new Set(connected),
  seenHandshakes: new Map(seen),
  restoredHandshakes: new Map(restored),
});

describe("diffHandshakes", () => {
  it("signale une connexion et met l'état à jour", () => {
    const { state, changes } = diffHandshakes(stateWith([[KEY_A, "alice"]]), [{ publicKey: KEY_A, timestamp: NOW }], NOW);
    expect(changes).toEqual([{ peer: "alice", connected: true, handshakeAt: new Date(NOW * 1000) }]);
    expect(state.connectedPeers.has(KEY_A)).toBe(true);
    expect(state.seenHandshakes.get(KEY_A)).toBe(NOW);
  });

  it("signale une déconnexion sans toucher au dernier handshake vu", () => {
    const old = NOW - 301;
    const { state, changes } = diffHandshakes(stateWith([[KEY_A, "alice"]], [KEY_A], [[KEY_A, NOW - 400]]), [{ publicKey: KEY_A, timestamp: old }], NOW);
    expect(changes).toEqual([{ peer: "alice", connected: false, handshakeAt: new Date(old * 1000) }]);
    expect(state.connectedPeers.has(KEY_A)).toBe(false);
    expect(state.seenHandshakes.get(KEY_A)).toBe(NOW - 400);
  });

  it("met à jour le handshake d'un peer toujours connecté, sans alerte", () => {
    const { state, changes } = diffHandshakes(stateWith([[KEY_A, "alice"]], [KEY_A], [[KEY_A, NOW - 120]]), [{ publicKey: KEY_A, timestamp: NOW - 10 }], NOW);
    expect(changes).toEqual([]);
    expect(state.seenHandshakes.get(KEY_A)).toBe(NOW - 10);
  });

  it("met à jour le handshake d'un peer toujours déconnecté, sans alerte", () => {
    const { state, changes } = diffHandshakes(stateWith([[KEY_A, "alice"]]), [{ publicKey: KEY_A, timestamp: NOW - 1000 }], NOW);
    expect(changes).toEqual([]);
    expect(state.seenHandshakes.get(KEY_A)).toBe(NOW - 1000);
  });

  it("nomme un peer inconnu par le début de sa clé", () => {
    const { changes } = diffHandshakes(createWireGuardState(), [{ publicKey: KEY_A, timestamp: NOW }], NOW);
    expect(changes[0]?.peer).toBe("clé inconnue abcdefghij…");
  });

  it("ne modifie pas l'état reçu", () => {
    const initial = stateWith([[KEY_A, "alice"]]);
    diffHandshakes(initial, [{ publicKey: KEY_A, timestamp: NOW }], NOW);
    expect(initial.connectedPeers.size).toBe(0);
  });
});

describe("changedHandshakes", () => {
  it("ne garde que les handshakes nouveaux ou plus récents", () => {
    const before = new Map([[KEY_A, NOW - 120]]);
    const after = new Map([
      [KEY_A, NOW - 120],
      [KEY_B, NOW],
    ]);
    expect(changedHandshakes(before, after)).toEqual([{ publicKey: KEY_B, timestamp: NOW }]);

    after.set(KEY_A, NOW - 5);
    expect(changedHandshakes(before, after)).toEqual([
      { publicKey: KEY_A, timestamp: NOW - 5 },
      { publicKey: KEY_B, timestamp: NOW },
    ]);
  });
});

describe("listPeers", () => {
  it("retrouve la dernière connexion enregistrée quand WireGuard l'a oubliée", () => {
    const [peer] = listPeers(stateWith([[KEY_A, "alice"]], [], [], [[KEY_A, NOW - 86_400]]));
    expect(peer?.lastHandshake).toEqual(new Date((NOW - 86_400) * 1000));
  });

  it("garde le handshake le plus récent entre WireGuard et la base", () => {
    const [peer] = listPeers(stateWith([[KEY_A, "alice"]], [], [[KEY_A, NOW - 10]], [[KEY_A, NOW - 86_400]]));
    expect(peer?.lastHandshake).toEqual(new Date((NOW - 10) * 1000));
  });

  it("n'affiche pas un peer retiré de la config, même s'il reste en base", () => {
    const peers = listPeers(stateWith([[KEY_A, "alice"]], [], [], [[KEY_B, NOW]]));
    expect(peers.map((peer) => peer.name)).toEqual(["alice"]);
    expect(peers[0]?.lastHandshake).toBeNull();
  });
});

describe("parseHandshakes", () => {
  it("lit les handshakes et ignore les peers jamais connectés", () => {
    expect(parseHandshakes(`${KEY_A}\t1765450000\n${KEY_B}\t0\n\n`)).toEqual([{ publicKey: KEY_A, timestamp: 1765450000 }]);
  });
});

describe("parsePeerNames", () => {
  it("associe chaque clé au commentaire peer_ qui précède son bloc", () => {
    const config = `[Interface]
Address = 10.13.13.1
ListenPort = 51820
PrivateKey = SERVERPRIVATEKEYSERVERPRIVATEKEYSERVERPRIV=

[Peer]
# peer_MiniCraft
PublicKey = ${KEY_A}
PresharedKey = xxx
AllowedIPs = 10.13.13.2/32

[Peer]
# peer_telephone
PublicKey = ${KEY_B}
AllowedIPs = 10.13.13.3/32
`;
    expect(parsePeerNames(config)).toEqual(
      new Map([
        [KEY_A, "MiniCraft"],
        [KEY_B, "telephone"],
      ]),
    );
  });

  it("ignore un bloc sans commentaire de nom", () => {
    expect(parsePeerNames(`[Peer]\nPublicKey = ${KEY_A}\n`).size).toBe(0);
  });
});
