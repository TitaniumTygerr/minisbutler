import { DISK_SUBJECT_PREFIX } from "../metrics-dictionary.ts";

export const diskSubject = (diskId: string): string => `${DISK_SUBJECT_PREFIX}${diskId}`;
