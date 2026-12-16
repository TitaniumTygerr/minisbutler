import { UserFacingError } from "../../../../commons/errors/user-facing-error.ts";
import { humanize } from "../../../../commons/helpers/humanize.ts";
import { isDefined } from "../../../../commons/helpers/is-defined.ts";
import type { Core } from "../../../../core/types/core.ts";
import { DEFAULT_SERVICE_EMOJI } from "../../../../dictionaries/docker-labels/docker-labels-dictionary.ts";
import { diskSubject } from "../../../../dictionaries/metrics/derived/disk-subject.ts";
import { parseDiskSubject } from "../../../../dictionaries/metrics/derived/parse-disk-subject.ts";
import { parseServiceSubject } from "../../../../dictionaries/metrics/derived/parse-service-subject.ts";
import { serviceSubject } from "../../../../dictionaries/metrics/derived/service-subject.ts";
import { MACHINE_SUBJECT, METRICS } from "../../../../dictionaries/metrics/metrics-dictionary.ts";
import { MetricName } from "../../../../dictionaries/metrics/types/metric-name.ts";
import { ServiceCategory } from "../../../../dictionaries/service-categories/types/service-category.ts";
import { METRICS_RANGES } from "../../dictionaries/metrics-range/metrics-range-dictionary.ts";
import type { MetricsRange } from "../../dictionaries/metrics-range/types/metrics-range.ts";
import { drawChart } from "./internals/draw-chart.ts";
import type { DrawnChart } from "./types/drawn-chart.ts";
import type { MetricsPageData } from "./types/metrics-page-data.ts";

export class MetricsPageManager {
  private readonly core: Core;

  constructor(core: Core) {
    this.core = core;
  }

  load = async (machineId: string | undefined, range: MetricsRange): Promise<MetricsPageData> => {
    const { core } = this;
    const machines = core.machines.list();
    const machine = (machineId ? core.machines.find(machineId) : null) ?? machines[0];
    if (!machine) throw new UserFacingError("Aucune machine n'est activée", 404);

    const to = new Date();
    const from = new Date(to.getTime() - METRICS_RANGES[range].durationMs);
    const chart = async (subject: string, metric: MetricName, title = METRICS[metric].label): Promise<DrawnChart> => {
      const series = await core.metrics.getSeries({ machine: machine.id, subject, metric, from, to });
      return { title, unit: METRICS[metric].unit, drawing: drawChart(series, METRICS[metric].max, from, to) };
    };

    const machineMetrics = machine.host
      ? [MetricName.Cpu, MetricName.Memory, MetricName.Temperature]
      : machine.moonraker
        ? [MetricName.Cpu, MetricName.Temperature]
        : [];

    const subjects = await core.metrics.listSubjects(machine.id, from);
    const diskLabels = new Map(machine.host?.disks.map((disk) => [disk.id, disk.label]) ?? []);
    const snapshot = await core.machines.getSnapshot(machine.id);
    const serviceList = snapshot.services && "list" in snapshot.services ? snapshot.services.list : [];
    const services = new Map(serviceList.map((s) => [s.definition.id, s.definition]));

    const diskIds = subjects.map(parseDiskSubject).filter(isDefined).sort();
    const serviceIds = subjects.map(parseServiceSubject).filter(isDefined);

    const [machineCharts, diskCharts, serviceCharts] = await Promise.all([
      Promise.all(machineMetrics.map((metric) => chart(MACHINE_SUBJECT, metric))),
      Promise.all(diskIds.map((id) => chart(diskSubject(id), MetricName.Disk, `💾 ${diskLabels.get(id) ?? humanize(id)}`))),
      Promise.all(
        serviceIds.map(async (id) => ({
          label: services.get(id)?.label ?? humanize(id),
          emoji: services.get(id)?.emoji ?? DEFAULT_SERVICE_EMOJI,
          category: services.get(id)?.category ?? ServiceCategory.Other,
          cpu: await chart(serviceSubject(id), MetricName.Cpu),
          memory: await chart(serviceSubject(id), MetricName.MemoryUsed),
        })),
      ),
    ]);

    serviceCharts.sort((a, b) => a.label.localeCompare(b.label, "fr"));
    return { machines, machine, range, from, to, machineCharts, diskCharts, serviceCharts };
  };
}
