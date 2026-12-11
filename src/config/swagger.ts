/**
 * swagger.ts
 * Configuración de la documentación Swagger (OpenAPI). Junta los datos generales de la API
 * con los bloques @openapi que escribimos encima de cada ruta, y deja el resultado en
 * "especificacion". Lo importa app.ts para servir la página en /api/docs.
 */

import path from "node:path";
import swaggerJsdoc from "swagger-jsdoc";

import { LIMITE_MAXIMO, LIMITE_POR_DEFECTO, PREFIJO_API } from "./constantes";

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
        // Datos de paginación que acompañan a todos los listados.
        Meta: {
          type: "object",
          properties: {
            pagina: { type: "integer", example: 1 },
            limite: { type: "integer", example: 10 },
            total: { type: "integer", example: 42 },
          },
        },
      },

      // Parámetros que se repiten en muchas rutas. Los valores salen de constantes.ts,
      // para que Swagger y zod no puedan decir cosas distintas.
      parameters: {
        Id: {
          name: "id",
          in: "path",
          required: true,
          description: "Identificador numérico del recurso",
          schema: { type: "integer", minimum: 1, example: 1 },
        },
        Pagina: {
          name: "pagina",
          in: "query",
          description: "Número de página",
          schema: { type: "integer", minimum: 1, default: 1 },
        },
        Limite: {
          name: "limite",
          in: "query",
          description: `Elementos por página (máximo ${LIMITE_MAXIMO})`,
          schema: {
            type: "integer",
            minimum: 1,
            maximum: LIMITE_MAXIMO,
            default: LIMITE_POR_DEFECTO,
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
