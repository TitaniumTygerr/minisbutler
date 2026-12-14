interface RunEveryOptions {
  initialDelayMs?: number;
  onError: (err: unknown) => void;
}

/** Une exécution n'est jamais lancée tant que la précédente tourne encore : un Docker qui rame ne doit pas empiler les relevés. */
export const runEvery = (intervalMs: number, task: () => Promise<void>, options: RunEveryOptions): () => void => {
  let running = false;
  let stopped = false;

  const tick = async (): Promise<void> => {
    if (running || stopped) return;
    running = true;
    try {
      await task();
    } catch (err) {
      options.onError(err);
    } finally {
      running = false;
    }
  };

  const initial = setTimeout(() => void tick(), options.initialDelayMs ?? 0);
  const interval = setInterval(() => void tick(), intervalMs);

  return () => {
    stopped = true;
    clearTimeout(initial);
    clearInterval(interval);
  };
}
