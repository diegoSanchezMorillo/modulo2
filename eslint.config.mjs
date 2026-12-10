/**
 * eslint.config.mjs
 * Configuración de ESLint: revisa la calidad del código (no el formato, que lo lleva Prettier).
 * Es .mjs porque ESLint usa "import" en su configuración y el proyecto es CommonJS.
 */

import js from "@eslint/js";
import prettier from "eslint-config-prettier";
import { defineConfig } from "eslint/config";
import tseslint from "typescript-eslint";

export default defineConfig(
  // 1. No se revisa el código generado: el compilado (dist) y el cliente de Prisma (src/generated).
  //    node_modules ya lo ignora ESLint por defecto.
  { ignores: ["dist", "src/generated"] },

  // 2. Reglas recomendadas de JavaScript y de TypeScript (incluyen prohibir any y var).
  js.configs.recommended,
  tseslint.configs.recommended,

  // 3. Apaga las reglas de formato que chocarían con Prettier.
  prettier,

  // 4. Reglas propias de AGENTS.md. Van después de Prettier porque este apaga "curly".
  {
    rules: {
      // Variables y parámetros sin usar son error, salvo los que empiezan por _ (como _req).
      "@typescript-eslint/no-unused-vars": ["error", { argsIgnorePattern: "^_" }],
      // Llaves siempre, aunque el if tenga una sola línea.
      curly: ["error", "all"],
    },
  },
);
