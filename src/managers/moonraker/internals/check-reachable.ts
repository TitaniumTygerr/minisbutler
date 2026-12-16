const FETCH_TIMEOUT_MS = 4_000;

export const checkReachable = async (url: string | null): Promise<boolean> => {
  if (url === null) return false;
  try {
    const response = await fetch(url, { signal: AbortSignal.timeout(FETCH_TIMEOUT_MS) });
    await response.body?.cancel();
    return response.ok;
  } catch {
    return false;
  }
};
