import { SERVICE_SUBJECT_PREFIX } from "../metrics-dictionary.ts";

export const parseServiceSubject = (subject: string): string | null =>
  subject.startsWith(SERVICE_SUBJECT_PREFIX) ? subject.slice(SERVICE_SUBJECT_PREFIX.length) : null;
