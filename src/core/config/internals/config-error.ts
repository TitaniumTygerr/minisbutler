export class ConfigError extends Error {
  constructor(problems: readonly string[]) {
    super(`[Config] Configuration incomplète :\n${problems.map((p) => `  - ${p}`).join("\n")}`);
    this.name = "ConfigError";
  }
}
