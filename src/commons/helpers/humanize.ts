export const humanize = (id: string): string => {
  const spaced = id.replace(/[-_]+/g, " ").trim();

  return spaced.charAt(0).toUpperCase() + spaced.slice(1);
}
