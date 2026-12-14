export const StatusDot = ({ level, label }: { level: "ok" | "warn" | "danger" | "off"; label: string }) => (
  <span class={`dot dot-${level}`} role="img" aria-label={label} title={label} />
);
