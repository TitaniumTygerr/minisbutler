export enum BackupStatus {
  Ok = "ok",
  Skipped = "skip",
  Missing = "missing",
  Failed = "fail",
}

export interface BackupEntry {
  name: string;
  status: BackupStatus;
}

export interface BackupReport {
  timestamp: Date;
  entries: BackupEntry[];
}
