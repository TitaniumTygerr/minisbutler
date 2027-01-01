import type { BackupReport } from "../../commons/types/backup-report.ts";
import type { BackupSourceConfig } from "../../core/config/types/config.ts";
import type { FilesManager } from "../files/files-manager.ts";
import { parseBackupReport } from "./internals/parse-backup-report.ts";
import { parseRebootPending } from "./internals/parse-reboot-pending.ts";

export class BackupManager {
  private lastSeen: number | null = null;
  private lastAnnouncedReboot: number | null = null;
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
    if (await this.readPendingReboot(now)) return null;

    this.lastSeen = report.timestamp.getTime();
    return report;
  };

  readNewReboot = async (bootedAt: Date, now: Date = new Date()): Promise<Date | null> => {
    const scheduledAt = await this.readPendingReboot(now);
    if (!scheduledAt || scheduledAt <= bootedAt || scheduledAt.getTime() === this.lastAnnouncedReboot) return null;

    this.lastAnnouncedReboot = scheduledAt.getTime();
    return scheduledAt;
  };

  private readPendingReboot = async (now: Date): Promise<Date | null> => {
    const raw = await this.files.read(this.config.rebootPendingPath).catch(() => "");
    return parseRebootPending(raw, now);
  };
}
