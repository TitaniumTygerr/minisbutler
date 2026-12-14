import type { FastifyBaseLogger } from "fastify";
import type { PeerInfo } from "../../commons/types/peer-info.ts";
import type { WireGuardSourceConfig } from "../../core/config/types/config.ts";
import type { MachineId } from "../../dictionaries/machines/types/machine-id.ts";
import type { DatabaseManager } from "../database/database-manager.ts";
import type { DockerManager } from "../docker/docker-manager.ts";
import { changedHandshakes } from "./internals/changed-handshakes.ts";
import { createWireGuardState } from "./internals/create-wireguard-state.ts";
import { diffHandshakes } from "./internals/diff-handshakes.ts";
import { listPeers } from "./internals/list-peers.ts";
import { loadSavedHandshakes } from "./internals/load-saved-handshakes.ts";
import type { Handshake } from "./internals/parse-handshakes.ts";
import { parseHandshakes } from "./internals/parse-handshakes.ts";
import { parsePeerNames } from "./internals/parse-peer-names.ts";
import { upsertHandshakes } from "./internals/upsert-handshakes.ts";
import type { PeerChange } from "./types/peer-change.ts";
import type { WireGuardState } from "./types/wireguard-state.ts";

const NAMES_RELOAD_COOLDOWN_MS = 5 * 60_000;

export class WireGuardManager {
  private state: WireGuardState = createWireGuardState();
  private lastNamesLoad = 0;
  private restored = false;
  private readonly machine: MachineId;
  private readonly docker: DockerManager;
  private readonly database: DatabaseManager;
  private readonly config: WireGuardSourceConfig;
  private readonly logger: FastifyBaseLogger;

  constructor(machine: MachineId, docker: DockerManager, database: DatabaseManager, config: WireGuardSourceConfig, logger: FastifyBaseLogger) {
    this.machine = machine;
    this.docker = docker;
    this.database = database;
    this.config = config;
    this.logger = logger;
  }

  getPeers = (): PeerInfo[] => listPeers(this.state);

  refresh = async (now: Date = new Date()): Promise<PeerChange[]> => {
    const output = await this.docker.exec(this.config.container, ["wg", "show", this.config.interface, "latest-handshakes"]);
    const handshakes = parseHandshakes(output);
    if (!this.restored) await this.restoreHandshakes();

    const neverLoaded = this.lastNamesLoad === 0;
    const hasUnknownPeer = handshakes.some((h) => !this.state.peerNames.has(h.publicKey));
    if (neverLoaded || (hasUnknownPeer && now.getTime() - this.lastNamesLoad > NAMES_RELOAD_COOLDOWN_MS)) {
      await this.loadPeerNames();
    }

    const previous = this.state;
    const { state, changes } = diffHandshakes(previous, handshakes, Math.floor(now.getTime() / 1000));
    this.state = state;
    await this.saveHandshakes(changedHandshakes(previous.seenHandshakes, state.seenHandshakes));
    return changes;
  };

  private loadPeerNames = async (): Promise<void> => {
    this.lastNamesLoad = Date.now();
    const names = await this.readNamesFromConfig();
    if (names.size > 0) this.state = { ...this.state, peerNames: names };
  };

  private readNamesFromConfig = async (): Promise<Map<string, string>> => {
    try {
      const output = await this.docker.exec(this.config.container, [
        "grep",
        "-E",
        "^(# *peer_|PublicKey)",
        this.config.configPath,
      ]);
      const names = parsePeerNames(output);
      this.logger.info(`${names.size} peer(s) WireGuard trouvé(s) dans ${this.config.configPath}`);
      return names;
    } catch (err) {
      this.logger.warn({ err }, `Config WireGuard illisible (${this.config.configPath}) : les peers s'afficheront sous leur clé`);
      return new Map();
    }
  };

  /** Une seule tentative : la base répondait forcément au démarrage, puisque les migrations venaient de passer. */
  private restoreHandshakes = async (): Promise<void> => {
    this.restored = true;
    try {
      const saved = await loadSavedHandshakes(this.database.db, this.machine);
      this.state = { ...this.state, restoredHandshakes: saved };
    } catch (err) {
      this.logger.warn({ err }, "Impossible de relire les derniers handshakes WireGuard enregistrés");
    }
  };

  private saveHandshakes = async (handshakes: Handshake[]): Promise<void> => {
    try {
      await upsertHandshakes(this.database.db, this.machine, handshakes);
    } catch (err) {
      this.logger.warn({ err }, "Impossible d'enregistrer les derniers handshakes WireGuard");
    }
  };
}
