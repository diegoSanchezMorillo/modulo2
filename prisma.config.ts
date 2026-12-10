/**
 * prisma.config.ts
 * Configuración del CLI de Prisma (migrate, generate, studio): dónde está el esquema,
 * dónde guardar las migraciones y cómo conectarse a MySQL.
 */

import { defineConfig } from "prisma/config";

import { entorno } from "./src/config/entorno";

export default defineConfig({
  schema: "prisma/schema.prisma",
  migrations: {
    path: "prisma/migrations",
    // Comando que lanza "npx prisma db seed" (en Prisma 7 no se ejecuta solo tras migrar).
    seed: "tsx prisma/semilla/index.ts",
  },
  // La URL sale de entorno.ts, que ya carga el .env y comprueba que existe.
  datasource: {
    url: entorno.urlBaseDatos,
  },
});
