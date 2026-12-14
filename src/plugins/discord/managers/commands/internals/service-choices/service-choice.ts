const SEPARATOR = "/";

interface ServiceRef {
  machine: string;
  service: string;
}

export const toServiceChoiceValue = (machine: string, service: string): string =>
  `${machine}${SEPARATOR}${service}`;

export const parseServiceChoiceValue = (value: string): ServiceRef | null => {
  const index = value.indexOf(SEPARATOR);
  if (index <= 0 || index === value.length - 1) return null;
  return { machine: value.slice(0, index), service: value.slice(index + 1) };
};
