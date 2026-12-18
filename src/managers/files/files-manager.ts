import { readFile, statfs } from "node:fs/promises";
import type { DockerManager } from "../docker/docker-manager.ts";
import { parseStatfs, STATFS_FORMAT } from "./internals/parse-statfs.ts";
import type { FsStats } from "./types/fs-stats.ts";

interface Probe {
  docker: DockerManager;
  container: string;
}

export class FilesManager {
  private readonly probe: Probe | null;

  constructor(probe: Probe | null) {
    this.probe = probe;
  }

  read = (path: string): Promise<string> =>
    this.probe ? this.probe.docker.exec(this.probe.container, ["cat", path]) : readFile(path, "utf8");

  statfs = async (path: string): Promise<FsStats> =>
    this.probe ? parseStatfs(await this.probe.docker.exec(this.probe.container, ["stat", "-f", "-c", STATFS_FORMAT, path])) : statfs(path);
}
