import type { ComponentChildren } from "preact";
import type { ServiceLevel } from "../../../../../dictionaries/levels/types/service-level.ts";
import { StatusDot } from "../ui/status-dot.tsx";

interface ServiceRowProps {
  emoji: string;
  label: string;
  level: ServiceLevel;
  text: string;
  meta?: ComponentChildren;
  actions?: ComponentChildren;
}

export const ServiceRow = ({ emoji, label, level, text, meta, actions }: ServiceRowProps) => (
  <li class={`service service-${level}`}>
    <StatusDot level={level} label={text} />
    <span class="service-name">
      <span aria-hidden="true">{emoji}</span> {label}
    </span>
    <span class="service-meta">
      {level !== "ok" && <span class="tag">{text}</span>}
      {meta}
    </span>
    {actions && <span class="service-actions">{actions}</span>}
  </li>
);
