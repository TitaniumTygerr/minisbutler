import { formatNumber } from "../../../helpers/format-number.ts";
import { formatShortDateTime } from "../../../helpers/format-short-date-time.ts";
import type { DrawnChart } from "../../../managers/metrics-page/types/drawn-chart.ts";

interface LineChartProps {
  chart: DrawnChart;
  from: Date;
  to: Date;
  compact?: boolean;
}

export const LineChart = ({ chart, from, to, compact = false }: LineChartProps) => {
  const { drawing } = chart;

  if (!drawing) {
    return (
      <figure class={`chart ${compact ? "chart-compact" : ""}`}>
        <figcaption>
          <span>{chart.title}</span>
        </figcaption>
        <p class="empty">Pas encore de mesure sur cette période.</p>
      </figure>
    );
  }

  const unit = ` ${chart.unit}`;

  return (
    <figure class={`chart ${compact ? "chart-compact" : ""}`}>
      <figcaption>
        <span>{chart.title}</span>
        <strong>
          {formatNumber(drawing.last)}
          {unit}
        </strong>
        <small>
          moy. {formatNumber(drawing.average)}
          {unit} · max {formatNumber(drawing.peak)}
          {unit}
        </small>
      </figcaption>
      <svg
        viewBox={`0 0 ${drawing.width} ${drawing.height}`}
        preserveAspectRatio="none"
        role="img"
        aria-label={`${chart.title}, dernière valeur ${formatNumber(drawing.last)}${unit}`}
      >
        <path class="chart-band" d={drawing.band} />
        <path class="chart-line" d={drawing.line} vector-effect="non-scaling-stroke" />
      </svg>
      {!compact && (
        <div class="chart-axis">
          <span>{formatShortDateTime(from)}</span>
          <span>
            échelle 0 – {formatNumber(drawing.yMax)}
            {unit}
          </span>
          <span>{formatShortDateTime(to)}</span>
        </div>
      )}
    </figure>
  );
};
