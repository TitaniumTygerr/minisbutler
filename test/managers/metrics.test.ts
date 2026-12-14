import { describe, expect, it } from "vitest";
import { diskSubject } from "../../src/dictionaries/metrics/derived/disk-subject.ts";
import { parseDiskSubject } from "../../src/dictionaries/metrics/derived/parse-disk-subject.ts";
import { parseServiceSubject } from "../../src/dictionaries/metrics/derived/parse-service-subject.ts";
import { serviceSubject } from "../../src/dictionaries/metrics/derived/service-subject.ts";
import { chooseResolution } from "../../src/managers/metrics/internals/choose-resolution.ts";
import { floorToBucket } from "../../src/managers/metrics/internals/floor-to-bucket.ts";
import { SeriesResolution } from "../../src/managers/metrics/types/series.ts";

const HOUR = 3_600_000;

describe("floorToBucket", () => {
  it("ramène au début de la tranche de 5 minutes", () => {
    expect(floorToBucket(new Date("2026-12-11T12:07:42.500Z"))).toEqual(new Date("2026-12-11T12:05:00Z"));
    expect(floorToBucket(new Date("2026-12-11T12:05:00Z"))).toEqual(new Date("2026-12-11T12:05:00Z"));
  });
});

describe("chooseResolution", () => {
  const now = new Date("2026-12-11T12:00:00Z");
  const ago = (hours: number) => new Date(now.getTime() - hours * HOUR);

  it("prend les mesures brutes pour une période courte et récente", () => {
    expect(chooseResolution(ago(6), now, now)).toBe(SeriesResolution.Raw);
  });

  it("prend les tranches au-delà de 6 h", () => {
    expect(chooseResolution(ago(24), now, now)).toBe(SeriesResolution.FiveMinutes);
  });

  it("prend les tranches pour une période courte mais plus vieille que 48 h", () => {
    expect(chooseResolution(ago(50), ago(47), now)).toBe(SeriesResolution.FiveMinutes);
  });
});

describe("sujets des mesures", () => {
  it("relit l'id d'un disque ou d'un service, et rien d'autre", () => {
    expect(parseDiskSubject(diskSubject("sd"))).toBe("sd");
    expect(parseServiceSubject(serviceSubject("jellyfin"))).toBe("jellyfin");
    expect(parseDiskSubject(serviceSubject("jellyfin"))).toBeNull();
    expect(parseServiceSubject("")).toBeNull();
  });
});
