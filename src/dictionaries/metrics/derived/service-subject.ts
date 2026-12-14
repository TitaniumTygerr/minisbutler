import { SERVICE_SUBJECT_PREFIX } from "../metrics-dictionary.ts";

export const serviceSubject = (serviceId: string): string => `${SERVICE_SUBJECT_PREFIX}${serviceId}`;
