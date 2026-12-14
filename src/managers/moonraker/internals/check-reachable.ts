const FETCH_TIMEOUT_MS = 4_000;

export const checkReachable = async (url: string | null): Promise<boolean> => {
  if (url === null) return false;
  try {
    await fetch(url, { method: "GET", signal: AbortSignal.timeout(FETCH_TIMEOUT_MS) });
    return true;
  } catch {
    return false;
  }
};
