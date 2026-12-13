import type { EnvReader } from "../types/env-reader.ts";

export const createEnvReader = (env: NodeJS.ProcessEnv): EnvReader => {
  const problems: string[] = [];
  const read = (name: string): string | null => {
    const value = env[name]?.trim();
    return value === undefined || value === "" ? null : value;
  };

  return {
    required: (name) => {
      const value = read(name);
      if (value === null) problems.push(`Variable manquante : ${name}`);
      return value ?? "";
    },
    optional: (name, fallback) => read(name) ?? fallback,
    nullable: read,
    problem: (message) => {
      problems.push(message);
    },
    problems,
  };
};
