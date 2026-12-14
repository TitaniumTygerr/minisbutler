import type { Level } from "../../../../../dictionaries/levels/types/level.ts";

interface MeterProps {
  label: string;
  value: string;
  detail?: string;
  percent?: number;
  level?: Level;
}

export const Meter = ({ label, value, detail, percent, level = "ok" }: MeterProps) => (
  <div class={`meter meter-${level}`}>
    <span class="meter-label">{label}</span>
    <strong class="meter-value">{value}</strong>
    {detail && <span class="meter-detail">{detail}</span>}
    {percent !== undefined && (
      <span class="meter-bar" aria-hidden="true">
        <span style={{ width: `${Math.min(100, Math.max(0, percent))}%` }} />
      </span>
    )}
  </div>
);
