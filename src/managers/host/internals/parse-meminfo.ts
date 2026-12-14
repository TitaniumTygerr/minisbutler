interface MemInfo {
  totalMB: number;
  availableMB: number;
}

export const parseMeminfo = (raw: string): MemInfo | null => {
  const values = new Map<string, number>();
  for (const line of raw.split("\n")) {
    const match = /^(\w+):\s+(\d+)/.exec(line);
    if (match?.[1] && match[2]) values.set(match[1], Number(match[2]));
  }
  const total = values.get("MemTotal");
  const available = values.get("MemAvailable");
  if (total === undefined || available === undefined) return null;
  return { totalMB: Math.round(total / 1024), availableMB: Math.round(available / 1024) };
};
