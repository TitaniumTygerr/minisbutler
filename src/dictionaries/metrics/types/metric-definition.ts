export interface MetricDefinition {
  label: string;
  unit: string;
  /** null : calculée d'après les valeurs. */
  max: number | null;
}
