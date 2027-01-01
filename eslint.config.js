import eslintJs from "@eslint/js";
import { defineConfig } from "eslint/config";
import tsEslint from "typescript-eslint";
import reactEslint from "eslint-plugin-react";
import hooksEslint from "eslint-plugin-react-hooks";

export default defineConfig({
  files: ["**/*.ts", "**/*.tsx"],

  extends: [
    eslintJs.configs.recommended,
    tsEslint.configs.recommended,
    reactEslint.configs.flat.recommended,
    reactEslint.configs.flat["jsx-runtime"],
    hooksEslint.configs.flat.recommended,
  ],
  rules: {
    "@typescript-eslint/explicit-function-return-type": "error",
  },

  // Configure language/parsing options
  languageOptions: {
    // Use TypeScript ESLint parser for TypeScript files
    parser: tsEslint.parser,
    parserOptions: {
      // Enable project service for better TypeScript integration
      projectService: true,
      tsconfigRootDir: import.meta.dirname,
    },
  },
  settings: { react: { version: "19" } },
});
