interface LevelThresholds {
  warn: number;
  danger: number;
}

export const TEMPERATURE_THRESHOLDS: LevelThresholds = { warn: 60, danger: 70 };
export const PERCENT_THRESHOLDS: LevelThresholds = { warn: 80, danger: 90 };
