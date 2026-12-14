export const formatDateFr = (date: Date): string => 
  date.toLocaleString("fr-FR", { timeZone: "Europe/Paris" });
