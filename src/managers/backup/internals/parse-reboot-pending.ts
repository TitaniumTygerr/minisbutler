const MAX_HOLD_SECONDS = 21_600;

/** Le conteneur reboot écrit ce fichier, scripts/boot-update.sh le supprime une fois tout relancé. */
export const parseRebootPending = (raw: string, now: Date): Date | null => {
  const scheduledAt = Number(raw.trim());
  if (raw.trim() === "" || !Number.isInteger(scheduledAt)) return null;
  return now.getTime() / 1000 - scheduledAt < MAX_HOLD_SECONDS ? new Date(scheduledAt * 1000) : null;
};
