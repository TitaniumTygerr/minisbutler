import type { BackupEntry, BackupReport } from "../../../commons/types/backup-report.ts";
import { BackupStatus } from "../../../commons/types/backup-report.ts";

const STATUSES = new Set<string>(Object.values(BackupStatus));

export const parseBackupReport = (raw: string): BackupReport | null => {
  const [firstLine, ...lines] = raw.trim().split("\n");
  if (!firstLine || !/^\d+$/.test(firstLine.trim())) return null;

  const entries: BackupEntry[] = [];
  for (const line of lines) {
    const separator = line.indexOf(":");
    if (separator <= 0) continue;
    const name = line.slice(0, separator).trim();
    const status = line.slice(separator + 1).trim();
    if (STATUSES.has(status)) entries.push({ name, status: status as BackupStatus });
  }

  return { timestamp: new Date(Number(firstLine.trim()) * 1000), entries };
};
