import { BUCKET_SECONDS } from "./retention.ts";

export const floorToBucket = (date: Date): Date => {
  const bucketMs = BUCKET_SECONDS * 1000;
  return new Date(Math.floor(date.getTime() / bucketMs) * bucketMs);
};
