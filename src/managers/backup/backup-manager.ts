import { readFile } from "node:fs/promises";
import type { BackupReport } from "../../commons/types/backup-report.ts";
import type { BackupSourceConfig } from "../../core/config/types/config.ts";
import { isRebootPending } from "./internals/is-reboot-pending.ts";
import { parseBackupReport } from "./internals/parse-backup-report.ts";

export class BackupManager {
  private lastSeen: number | null = null;
  private readonly config: BackupSourceConfig;

  constructor(config: BackupSourceConfig) {
    this.config = config;
  }

  /** Pour ne pas renvoyer le dernier rapport après un redémarrage de MinisButler. */
  markAsSeen = (timestamp: Date | null): void => {
    this.lastSeen = timestamp?.getTime() ?? null;
  };

  /** Pendant le reboot mensuel, le rapport attend que la machine soit relancée et à jour. */
  readNewReport = async (now: Date = new Date()): Promise<BackupReport | null> => {
    const raw = await readFile(this.config.reportPath, "utf8").catch(() => null);
    const report = raw === null ? null : parseBackupReport(raw);
    if (!report || report.timestamp.getTime() === this.lastSeen) return null;

    const rebootPending = await readFile(this.config.rebootPendingPath, "utf8").catch(() => "");
    if (isRebootPending(rebootPending, now)) return null;

    this.lastSeen = report.timestamp.getTime();
    return report;
  };
}
