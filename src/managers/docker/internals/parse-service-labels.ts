import { humanize } from "../../../commons/helpers/humanize.ts";
import type { ServiceDefinition } from "../../../commons/types/service-definition.ts";
import { DEFAULT_SERVICE_EMOJI, DOCKER_LABELS } from "../../../dictionaries/docker-labels/docker-labels-dictionary.ts";
import { parseServiceCategory } from "../../../dictionaries/service-categories/derived/parse-service-category.ts";

export const parseServiceLabels = (labels: Record<string, string>, containerName: string): ServiceDefinition | null => {
  const id = labels[DOCKER_LABELS.service];
  if (!id) return null;

  return {
    id,
    containerName,
    label: labels[DOCKER_LABELS.label] ?? humanize(id),
    emoji: labels[DOCKER_LABELS.emoji] ?? DEFAULT_SERVICE_EMOJI,
    category: parseServiceCategory(labels[DOCKER_LABELS.category]),
    controllable: labels[DOCKER_LABELS.controllable] === "true",
  };
};
