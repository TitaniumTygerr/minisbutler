import { describe, expect, it } from "vitest";
import { formatDateFr } from "../../src/commons/helpers/format-date-fr.ts";
import { formatMem } from "../../src/commons/helpers/format-mem.ts";
import { formatUptime } from "../../src/commons/helpers/format-uptime.ts";
import { humanize } from "../../src/commons/helpers/humanize.ts";
import { slugify } from "../../src/commons/helpers/slugify.ts";

describe("formatDateFr", () => {
  it.each([
    ["2026-01-15T12:00:00Z", "15/01/2026 13:00:00"],
    ["2026-07-15T12:00:00Z", "15/07/2026 14:00:00"],
    ["2026-03-29T00:59:00Z", "29/03/2026 01:59:00"],
    ["2026-03-29T01:00:00Z", "29/03/2026 03:00:00"],
    ["2026-10-25T00:59:00Z", "25/10/2026 02:59:00"],
    ["2026-10-25T01:00:00Z", "25/10/2026 02:00:00"],
  ])("%s → %s", (iso, expected) => {
    expect(formatDateFr(new Date(iso))).toBe(expected);
  });
});

describe("formatUptime", () => {
  it.each([
    [42, "0min"],
    [600, "10min"],
    [3 * 3600 + 15 * 60, "3h 15min"],
    [2 * 86_400 + 5 * 3600, "2j 5h"],
  ])("%i s → %s", (seconds, expected) => {
    expect(formatUptime(seconds)).toBe(expected);
  });
});

describe("formatMem", () => {
  it("passe en Go à partir de 1024 Mo", () => {
    expect(formatMem(512)).toBe("512 Mo");
    expect(formatMem(1536)).toBe("1.5 Go");
  });
});

describe("slugify", () => {
  it("retire accents, espaces et majuscules", () => {
    expect(slugify("Carte SD")).toBe("carte-sd");
    expect(slugify("  Disque Été #2 ")).toBe("disque-ete-2");
  });
});

describe("humanize", () => {
  it("transforme un identifiant en libellé", () => {
    expect(humanize("pingvin-share")).toBe("Pingvin share");
  });
});
