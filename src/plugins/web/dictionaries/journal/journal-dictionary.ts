import { formatDateFr } from "../../../../commons/helpers/format-date-fr.ts";
import { BackupStatus } from "../../../../commons/types/backup-report.ts";
import { ServiceAction } from "../../../../commons/types/service-action.ts";
import type { ButlerEvent } from "../../../../dictionaries/events/types/butler-event.ts";
import { EventKind } from "../../../../dictionaries/events/types/event-kind.ts";

const ACTION_VERBS: Record<ServiceAction, string> = {
  [ServiceAction.Start]: "démarré",
  [ServiceAction.Stop]: "arrêté",
  [ServiceAction.Restart]: "redémarré",
};

type Describers = { [K in EventKind]: (event: ButlerEvent<K>) => string };

export const JOURNAL: Describers = {
  [EventKind.ButlerStarted]: ({ payload: p }) => `MinisButler ${p.version} a démarré`,
  [EventKind.ServiceDown]: ({ payload: p }) => `${p.emoji} ${p.label} est passé de ${p.previousState} à ${p.state}`,
  [EventKind.ServiceUp]: ({ payload: p }) => `${p.emoji} ${p.label} tourne de nouveau (était ${p.previousState})`,
  [EventKind.ServiceUnhealthy]: ({ payload: p }) => `${p.emoji} ${p.label} est en mauvaise santé`,
  [EventKind.ServiceHealthy]: ({ payload: p }) => `${p.emoji} ${p.label} est de nouveau en bonne santé`,
  [EventKind.ServiceCrashLoop]: ({ payload: p }) => `${p.emoji} ${p.label} a redémarré ${p.restartCount} fois : boucle de crash probable`,
  [EventKind.ServiceControlled]: ({ payload: p }) =>
    `${p.emoji} ${p.label} ${ACTION_VERBS[p.action]} par ${p.actor.name} (${p.actor.channel})`,
  [EventKind.DiskFilling]: ({ payload: p }) => `💾 ${p.label} rempli à ${p.percent} % (${p.usedGB}/${p.totalGB} Go)`,
  [EventKind.DiskRecovered]: ({ payload: p }) => `💾 ${p.label} est redescendu à ${p.percent} %`,
  [EventKind.VpnPeerConnected]: ({ payload: p }) => `🟢 ${p.peer} s'est connecté au VPN`,
  [EventKind.VpnPeerDisconnected]: ({ payload: p }) => `⚫ ${p.peer} s'est déconnecté du VPN`,
  [EventKind.BackupReport]: ({ payload: p }) => {
    const failed = p.entries.filter((e) => e.status === BackupStatus.Failed || e.status === BackupStatus.Missing).length;
    return `🛠️ Sauvegarde du ${formatDateFr(new Date(p.reportedAt))} : ${p.entries.length} service(s)${failed > 0 ? `, ${failed} en échec` : ", tout va bien"}`;
  },
  [EventKind.DockerUnreachable]: ({ payload: p }) => `⚠️ Docker ne répond plus : ${p.error}`,
  [EventKind.DockerRecovered]: () => "✅ Docker répond de nouveau",
};
