import { describe, expect, it } from "vitest";
import { BackupStatus } from "../../src/commons/types/backup-report.ts";
import { BackupManager } from "../../src/managers/backup/backup-manager.ts";
import type { FilesManager } from "../../src/managers/files/files-manager.ts";
import { parseBackupReport } from "../../src/managers/backup/internals/parse-backup-report.ts";
import { parseRebootPending } from "../../src/managers/backup/internals/parse-reboot-pending.ts";

describe("parseBackupReport", () => {
  it("lit un vrai last-run.log", () => {
    const raw = "1754280685\nvalheim:ok\ncobblemon:missing\nmariadb:ok\npihole:fail\nduckdns:skip\n";
    expect(parseBackupReport(raw)).toEqual({
      timestamp: new Date(1754280685 * 1000),
      entries: [
        { name: "valheim", status: BackupStatus.Ok },
        { name: "cobblemon", status: BackupStatus.Missing },
        { name: "mariadb", status: BackupStatus.Ok },
        { name: "pihole", status: BackupStatus.Failed },
        { name: "duckdns", status: BackupStatus.Skipped },
      ],
    });
  });

  it("écarte les lignes au statut inconnu", () => {
    expect(parseBackupReport("1754280685\nvalheim:ok\nweird:???\n")?.entries).toEqual([{ name: "valheim", status: BackupStatus.Ok }]);
  });

  it("accepte un rapport sans service", () => {
    expect(parseBackupReport("1754280685\n")).toEqual({ timestamp: new Date(1754280685 * 1000), entries: [] });
  });

  it("refuse un rapport vide ou sans timestamp", () => {
    expect(parseBackupReport("")).toBeNull();
    expect(parseBackupReport("not-a-timestamp\nvalheim:ok\n")).toBeNull();
  });
});

describe("parseRebootPending", () => {
  const now = new Date(1_796_094_000 * 1000);

  it("lit un reboot récent", () => {
    expect(parseRebootPending(String(1_796_094_000 - 60), now)).toEqual(new Date((1_796_094_000 - 60) * 1000));
  });

  it("ignore un marqueur de plus de 6 h", () => {
    expect(parseRebootPending(String(1_796_094_000 - 21_600), now)).toBeNull();
  });

  it("ignore un marqueur illisible", () => {
    expect(parseRebootPending("", now)).toBeNull();
    expect(parseRebootPending("bientôt", now)).toBeNull();
  });
});

describe("BackupManager.readNewReboot", () => {
  const scheduledAt = 1_796_094_000;
  const now = new Date((scheduledAt + 60) * 1000);
  const files = { read: async () => String(scheduledAt) } as unknown as FilesManager;
  const config = { reportPath: "/report", rebootPendingPath: "/pending" };

  it("annonce un reboot prévu une seule fois", async () => {
    const backup = new BackupManager(config, files);
    const bootedAt = new Date((scheduledAt - 86_400) * 1000);
    expect(await backup.readNewReboot(bootedAt, now)).toEqual(new Date(scheduledAt * 1000));
    expect(await backup.readNewReboot(bootedAt, now)).toBeNull();
  });

  it("n'annonce pas un reboot déjà passé", async () => {
    const backup = new BackupManager(config, files);
    expect(await backup.readNewReboot(new Date((scheduledAt + 30) * 1000), now)).toBeNull();
  });
});
