import { formatDateFr } from "../../../../commons/helpers/format-date-fr.ts";
import { humanize } from "../../../../commons/helpers/humanize.ts";
import { ActorChannel } from "../../../../commons/types/actor.ts";
import { BackupStatus } from "../../../../commons/types/backup-report.ts";
import { ServiceAction } from "../../../../commons/types/service-action.ts";
import type { ButlerEvent } from "../../../../dictionaries/events/types/butler-event.ts";
import { EventKind } from "../../../../dictionaries/events/types/event-kind.ts";
import { MACHINES } from "../../../../dictionaries/machines/machines-dictionary.ts";
import type { MachineId } from "../../../../dictionaries/machines/types/machine-id.ts";
import { ACTION_VERBS } from "../../../../dictionaries/service-actions/service-actions-dictionary.ts";
import { CommandName } from "../command/types/command-name.ts";

const CHANNEL_LABELS: Record<ActorChannel, string> = {
  [ActorChannel.Discord]: "Discord",
  [ActorChannel.Web]: "le front",
};

const ACTION_EMOJIS: Record<ServiceAction, string> = {
  [ServiceAction.Start]: "▶️",
  [ServiceAction.Stop]: "🛑",
  [ServiceAction.Restart]: "🔁",
};

const BACKUP_EMOJIS: Record<BackupStatus, string> = {
  [BackupStatus.Ok]: "✅",
  [BackupStatus.Skipped]: "➖",
  [BackupStatus.Missing]: "❓",
  [BackupStatus.Failed]: "❌",
};

type Renderers = { [K in EventKind]: (event: ButlerEvent<K>) => string };

const machineName = (machine: MachineId | null): string => `${MACHINES[machine!].emoji} ${MACHINES[machine!].label}`;

export const NOTIFICATIONS: Renderers = {
  [EventKind.ButlerStarted]: ({ payload: p }) =>
    `✅ **MinisButler ${p.version} démarré !**\n` +
    `Commandes disponibles : ${Object.values(CommandName).map((name) => `\`/${name}\``).join(" ")}`,

  [EventKind.ServiceDown]: ({ payload: p }) =>
    `${p.emoji} **${p.label}** vient de passer à l'état \`${p.state}\`\n` +
    `État précédent : \`${p.previousState}\`\n` +
    `Redémarrages Docker : ${p.restartCount}`,

  [EventKind.ServiceUp]: ({ payload: p }) => `✅ **${p.label}** est de nouveau \`running\` (était \`${p.previousState}\`)`,

  [EventKind.ServiceUnhealthy]: ({ payload: p }) =>
    `❤️‍🩹 **${p.label}** est \`unhealthy\` !\nVérifie les logs : \`docker logs --tail 50 ${p.containerName}\``,

  [EventKind.ServiceHealthy]: ({ payload: p }) => `💚 **${p.label}** est de nouveau \`healthy\`.`,

  [EventKind.ServiceCrashLoop]: ({ payload: p }) =>
    `🔁 **${p.label}** a redémarré **${p.restartCount} fois** depuis son lancement.\n` +
    "Il est peut-être dans une boucle de crash. Vérifie les logs :\n" +
    `\`docker logs --tail 50 ${p.containerName}\``,

  [EventKind.ServiceControlled]: ({ payload: p }) =>
    `${ACTION_EMOJIS[p.action]} **${p.label}** a été ${ACTION_VERBS[p.action]} manuellement par ${p.actor.name} via ${CHANNEL_LABELS[p.actor.channel]}.`,

  [EventKind.DiskFilling]: ({ payload: p }) =>
    `💾 **${p.label}** rempli à ${p.percent}% (${Math.round(p.usedGB)}/${Math.round(p.totalGB)} Go)`,

  [EventKind.DiskRecovered]: ({ payload: p }) => `✅ **${p.label}** est redescendu à ${p.percent}%`,

  [EventKind.VpnPeerConnected]: ({ payload: p }) =>
    `🟢 *Connexion VPN détectée :* **${p.peer}** [${formatDateFr(new Date(p.handshakeAt))}]`,

  [EventKind.VpnPeerDisconnected]: ({ payload: p }) =>
    `🔴 *Déconnexion VPN :* **${p.peer}** [${formatDateFr(new Date(p.handshakeAt))}]`,

  [EventKind.BackupReport]: ({ machine, payload: p, at }) =>
    [
      `🛠️ **Rapport de maintenance ${machineName(machine)} — ${formatDateFr(at)}**`,
      `🔄 Dernier reboot : ${p.lastBootAt ? formatDateFr(new Date(p.lastBootAt)) : "inconnu"}`,
      `💾 Backup — ${formatDateFr(new Date(p.reportedAt))}`,
      ...p.entries.map((entry) => `${BACKUP_EMOJIS[entry.status]} ${humanize(entry.name)}`),
    ].join("\n"),

  [EventKind.RebootScheduled]: ({ machine }) => `🔄 **${machineName(machine)}** va redémarrer (reboot mensuel).`,

  [EventKind.DockerUnreachable]: ({ machine, payload: p }) =>
    `⚠️ **Une erreur docker est survenue sur ${machineName(machine)} !**\n**${p.error}**`,

  [EventKind.DockerRecovered]: ({ machine }) => `✅ Docker répond de nouveau sur ${machineName(machine)}.`,
};
