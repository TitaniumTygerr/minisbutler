const FETCH_TIMEOUT_MS = 4_000;

export const fetchMoonrakerResult = async <T>(url: string): Promise<T | null> => {
  try {
    const res = await fetch(url, { signal: AbortSignal.timeout(FETCH_TIMEOUT_MS) });
    if (!res.ok) return null;
    const body = (await res.json()) as { result?: T };
    return body.result ?? null;
  } catch {
    return null;
  }
};
