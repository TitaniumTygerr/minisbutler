export interface EnvReader {
  required: (name: string) => string;
  optional: (name: string, fallback: string) => string;
  nullable: (name: string) => string | null;
  problem: (message: string) => void;
  readonly problems: readonly string[];
}
