import { DISK_SUBJECT_PREFIX } from "../metrics-dictionary.ts";

export const parseDiskSubject = (subject: string): string | null =>
  subject.startsWith(DISK_SUBJECT_PREFIX) ? subject.slice(DISK_SUBJECT_PREFIX.length) : null;
