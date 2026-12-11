/**
 * swagger.ts
 * Configuración de la documentación Swagger (OpenAPI). Junta los datos generales de la API
 * con los bloques @openapi que escribimos encima de cada ruta, y deja el resultado en
 * "especificacion". Lo importa app.ts para servir la página en /api/docs.
 */

import path from "node:path";
import swaggerJsdoc from "swagger-jsdoc";

import { PREFIJO_API } from "./constantes";

const opciones: swaggerJsdoc.Options = {
  // Si un bloque @openapi está mal escrito, la API no arranca y dice dónde está el fallo.
  // Sin esto, la ruta simplemente no aparecería en la documentación y nadie se enteraría.
  failOnErrors: true,

  definition: {
    openapi: "3.0.3",
    info: {
      title: "API Conexión Rural",
      version: "1.0.0",
      description:
        "API REST de Conexión Rural, un programa de difusión sobre la brecha digital rural " +
        "en la Sierra Sur: publicaciones, convocatorias (cursos, ayudas y subvenciones) y " +
        "comentarios. Las rutas con candado necesitan un token: se consigue en " +
        "POST /auth/login y se pega en el botón Authorize.",
    },
    // URL relativa: Swagger la completa con el servidor desde el que se abre la página,
    // así funciona igual en cualquier puerto o máquina.
    servers: [{ url: PREFIJO_API, description: "Esta API" }],

    components: {
      // El botón "Authorize": el token JWT que se manda como "Authorization: Bearer <token>".
      securitySchemes: {
        bearerAuth: { type: "http", scheme: "bearer", bearerFormat: "JWT" },
      },

      // Forma de todos los errores de la API (la misma que devuelve manejador-errores.ts).
      schemas: {
        Error: {
          type: "object",
          properties: {
            error: {
              type: "object",
              properties: {
                codigo: { type: "string", example: "ERROR_VALIDACION" },
                mensaje: { type: "string", example: "Datos no válidos" },
                detalles: {
                  type: "array",
                  items: {
                    type: "object",
                    properties: {
                      campo: { type: "string", example: "email" },
                      mensaje: { type: "string" },
                    },
                  },
                },
              },
            },
          },
        },
      },

      // Respuestas de error que se repiten en muchas rutas. Cada ruta las enlaza con
      // $ref en vez de copiarlas.
      responses: {
        NoAutenticado: {
          description:
            "Falta el token, ha caducado o no es válido " +
            "(NO_AUTENTICADO, TOKEN_CADUCADO o TOKEN_INVALIDO)",
          content: { "application/json": { schema: { $ref: "#/components/schemas/Error" } } },
        },
        SinPermiso: {
          description: "El rol del usuario no tiene permiso para esta acción (SIN_PERMISO)",
          content: { "application/json": { schema: { $ref: "#/components/schemas/Error" } } },
        },
        NoEncontrado: {
          description: "El recurso no existe (NO_ENCONTRADO)",
          content: { "application/json": { schema: { $ref: "#/components/schemas/Error" } } },
        },
        ErrorValidacion: {
          description: "Los datos enviados no son válidos (ERROR_VALIDACION)",
          content: { "application/json": { schema: { $ref: "#/components/schemas/Error" } } },
        },
      },
    },
  },

  // Ficheros donde buscar los bloques @openapi. Con "npm run dev" son .ts y con "npm start"
  // son .js (en dist/), así que se aceptan las dos extensiones. /salud está en app.ts.
  apis: [path.join(__dirname, "../rutas/*.{ts,js}"), path.join(__dirname, "../app.{ts,js}")],
};

export const especificacion = swaggerJsdoc(opciones);
