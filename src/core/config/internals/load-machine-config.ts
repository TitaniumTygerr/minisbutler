import { MACHINES } from "../../../dictionaries/machines/machines-dictionary.ts";
import type { MachineId } from "../../../dictionaries/machines/types/machine-id.ts";
import { SourceKind } from "../../../dictionaries/machines/types/source-kind.ts";
import type { MachineConfig } from "../types/config.ts";
import type { EnvReader } from "../types/env-reader.ts";
import { parseDisks } from "./parse-disks.ts";

export const loadMachineConfig = (machine: MachineId, env: EnvReader): MachineConfig => {
  const { envPrefix } = MACHINES[machine];
  const sources: readonly SourceKind[] = MACHINES[machine].sources;
  const v = (name: string) => `${envPrefix}_${name}`;
  const has = (source: SourceKind) => sources.includes(source);

  return {
    probeContainer: env.nullable(v("PROBE_CONTAINER")),

    docker: has(SourceKind.Docker) ? { dockerHost: env.required(v("DOCKER_HOST")) } : null,

    host: has(SourceKind.Host)
      ? {
          root: env.optional(v("HOST_ROOT"), "/host"),
          disks: parseDisks(env.optional(v("DISKS"), ""), (message) => env.problem(`${v("DISKS")} : ${message}`)),
        }
      : null,

    wireguard: has(SourceKind.WireGuard)
      ? {
          container: env.optional(v("WIREGUARD_CONTAINER"), "wireguard"),
          interface: env.optional(v("WIREGUARD_INTERFACE"), "wg0"),
          configPath: env.optional(v("WIREGUARD_CONFIG"), "/config/wg_confs/wg0.conf"),
        }
      : null,

    backup: has(SourceKind.Backup)
      ? {
          reportPath: env.optional(v("BACKUP_REPORT"), "/host/backup-report/last-run.log"),
          rebootPendingPath: env.optional(v("REBOOT_PENDING"), "/host/reboot/pending"),
        }
      : null,

    moonraker: has(SourceKind.Moonraker)
      ? {
          moonrakerUrl: env.required(v("MOONRAKER_URL")),
          mainsailUrl: env.nullable(v("MAINSAIL_URL")),
          crowsnestUrl: env.nullable(v("CROWSNEST_URL")),
        }
      : null,
  };
};
