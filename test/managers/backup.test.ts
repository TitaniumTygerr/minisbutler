import { describe, expect, it } from "vitest";
import { BackupStatus } from "../../src/commons/types/backup-report.ts";
import { isRebootPending } from "../../src/managers/backup/internals/is-reboot-pending.ts";
import { parseBackupReport } from "../../src/managers/backup/internals/parse-backup-report.ts";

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

describe("isRebootPending", () => {
  const now = new Date(1_796_094_000 * 1000);

  it("retient le rapport quand un reboot récent est prévu", () => {
    expect(isRebootPending(String(1_796_094_000 - 60), now)).toBe(true);
  });

  it("ignore un marqueur de plus de 6 h", () => {
    expect(isRebootPending(String(1_796_094_000 - 21_600), now)).toBe(false);
  });

  it("ignore un marqueur illisible", () => {
    expect(isRebootPending("", now)).toBe(false);
    expect(isRebootPending("bientôt", now)).toBe(false);
  });
});
