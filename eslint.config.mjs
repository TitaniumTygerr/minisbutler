import js from "@eslint/js";
import { defineConfig } from "eslint/config";
import { createTypeScriptImportResolver } from "eslint-import-resolver-typescript";
import { importX } from "eslint-plugin-import-x";
import tseslint from "typescript-eslint";

const PLUGINS = ["web", "discord"];
const ARROW_ONLY = "Utilise une fonction fléchée.";

export default defineConfig(
  {
    ignores: ["dist/**", "node_modules/**", "public/**"],
  },
  js.configs.recommended,
  ...tseslint.configs.recommended,
  {
    files: ["**/*.{ts,tsx}"],
    plugins: { "import-x": importX },
    languageOptions: {
      parserOptions: {
        projectService: true,
        tsconfigRootDir: import.meta.dirname,
      },
    },
    settings: {
      "import-x/resolver-next": [createTypeScriptImportResolver({ project: "./tsconfig.json" })],
    },
    rules: {
      "@typescript-eslint/consistent-type-imports": ["error", { prefer: "type-imports" }],
      "@typescript-eslint/no-unused-vars": ["warn", { argsIgnorePattern: "^_", varsIgnorePattern: "^_" }],
      "@typescript-eslint/no-explicit-any": "off",
      "@typescript-eslint/no-floating-promises": "error",
      "@typescript-eslint/no-misused-promises": ["error", { checksVoidReturn: { arguments: false } }],
      "@typescript-eslint/method-signature-style": ["error", "property"],
      "no-restricted-syntax": [
        "error",
        { selector: "FunctionDeclaration", message: ARROW_ONLY },
        { selector: ":not(MethodDefinition, Property) > FunctionExpression", message: ARROW_ONLY },
        { selector: "MethodDefinition[kind='method']", message: ARROW_ONLY },
        { selector: "Property[method=true]", message: ARROW_ONLY },
      ],

      "import-x/no-restricted-paths": [
        "error",
        {
          zones: [
            {
              target: "./src/dictionaries",
              from: "./src/managers",
              message: "Un dictionnaire ne doit pas importer la logique d'un manager : la dépendance va toujours dans l'autre sens.",
            },
            ...PLUGINS.flatMap((plugin) =>
              [`./src/plugins/${plugin}/managers`, "./src/managers"].map((from) => ({
                target: `./src/plugins/${plugin}/dictionaries`,
                from,
                message: "Un dictionnaire ne doit pas importer la logique d'un manager : la dépendance va toujours dans l'autre sens.",
              })),
            ),
            ...["commons", "dictionaries", "managers", "core"].map((folder) => ({
              target: `./src/${folder}`,
              from: "./src/plugins",
              message: "Le Core ne doit pas dépendre d'un plugin : un plugin doit pouvoir être désactivé sans rien casser.",
            })),
            ...PLUGINS.map((plugin) => ({
              target: `./src/plugins/${plugin}`,
              from: "./src/plugins",
              except: [`./${plugin}`],
              message: "Un plugin ne doit pas importer un autre plugin : passe par le Core (app.core) ou par un événement.",
            })),
          ],
        },
      ],
    },
  },
  {
    files: ["**/*.mjs", "vitest.config.ts"],
    ...tseslint.configs.disableTypeChecked,
  },
);
