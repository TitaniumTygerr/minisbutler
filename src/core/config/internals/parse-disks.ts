import { slugify } from "../../../commons/helpers/slugify.ts";
import type { DiskConfig } from "../types/config.ts";

export const parseDisks = (value: string, onProblem: (message: string) => void): DiskConfig[] => {
  const disks: DiskConfig[] = [];
  for (const entry of value.split(",").map((e) => e.trim()).filter(Boolean)) {
    const separator = entry.indexOf("=");
    const label = entry.slice(0, separator).trim();
    const path = entry.slice(separator + 1).trim();
    if (separator <= 0 || label === "" || path === "") {
      onProblem(`Disque mal écrit : « ${entry} » (attendu : libellé=chemin)`);
      continue;
    }
    disks.push({ id: slugify(label), label, path });
  }
  return disks;
};
