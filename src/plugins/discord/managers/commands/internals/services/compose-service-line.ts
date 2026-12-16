export const composeServiceLine = (dot: string, name: string, parts: string[]): string => {
  const kept = parts.filter((part) => part !== "");
  return kept.length === 0 ? `${dot} ${name}` : `${dot} ${name} — ${kept.join(" · ")}`;
};
