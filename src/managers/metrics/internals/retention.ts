export const RAW_RETENTION_MS = 48 * 3_600_000;
export const ROLLUP_RETENTION_MS = 30 * 24 * 3_600_000;
export const BUCKET_SECONDS = 300;

/** Au-delà, un graphique lit les tranches plutôt que les mesures brutes. */
export const RAW_MAX_SPAN_MS = 6 * 3_600_000;

/** Les tranches sont recalculées sur cette fenêtre à chaque passage, pour rattraper un trou. */
export const ROLLUP_LOOKBACK_MS = 2 * 3_600_000;
