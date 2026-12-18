import type { BackupReport } from "../../commons/types/backup-report.ts";
import type { BackupSourceConfig } from "../../core/config/types/config.ts";
import type { FilesManager } from "../files/files-manager.ts";
import { isRebootPending } from "./internals/is-reboot-pending.ts";
import { parseBackupReport } from "./internals/parse-backup-report.ts";

export class BackupManager {
  private lastSeen: number | null = null;
  private readonly config: BackupSourceConfig;
  private readonly files: FilesManager;

  constructor(config: BackupSourceConfig, files: FilesManager) {
    this.config = config;
    this.files = files;
  }

  markAsSeen = (timestamp: Date | null): void => {
    this.lastSeen = timestamp?.getTime() ?? null;
  };

  readNewReport = async (now: Date = new Date()): Promise<BackupReport | null> => {
    const raw = await this.files.read(this.config.reportPath).catch(() => null);
    const report = raw === null ? null : parseBackupReport(raw);
    if (!report || report.timestamp.getTime() === this.lastSeen) return null;

    const rebootPending = await this.files.read(this.config.rebootPendingPath).catch(() => "");
    if (isRebootPending(rebootPending, now)) return null;

    this.lastSeen = report.timestamp.getTime();
    return report;
  };
}
