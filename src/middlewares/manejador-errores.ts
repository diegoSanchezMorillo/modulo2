/**
 * manejador-errores.ts
 * Middleware único de errores: convierte cualquier error en la respuesta { error: { ... } }.
 * Se registra el último en app.ts. Le llegan los errores que se lanzan en rutas, controladores y
 * servicios (Express 5 recoge solo los de las funciones async).
 */

import { NextFunction, Request, Response } from "express";

import { ErrorApi } from "../utilidades/error-api";

/**
 * Responde a cualquier error con el formato común de la API.
 * Express sabe que es un manejador de errores porque tiene 4 parámetros (el primero, el error).
 * @param error Lo que se ha lanzado. Es unknown porque en JavaScript se puede lanzar cualquier cosa.
 */
export function manejadorErrores(
  error: unknown,
  _req: Request,
  res: Response,
  _next: NextFunction,
) {
  // 1. Errores lanzados por nosotros: ya traen el código HTTP y el mensaje.
  if (error instanceof ErrorApi) {
    res.status(error.estado).json({
      error: { codigo: error.codigo, mensaje: error.message, detalles: error.detalles },
    });
    return;
  }

  // 2. Body con JSON mal escrito: express.json() lanza un SyntaxError con status 400.
  //    Es culpa de quien hace la petición, así que 400 y no 500.
  if (error instanceof SyntaxError && "status" in error && error.status === 400) {
    res.status(400).json({
      error: { codigo: "JSON_NO_VALIDO", mensaje: "El cuerpo de la petición no es un JSON válido" },
    });
    return;
  }

  // 3. Cualquier otro error es inesperado (un fallo nuestro o de la base de datos).
  //    Se apunta en la terminal para poder arreglarlo, pero al cliente no se le dan detalles
  //    internos: podrían mostrar nombres de tablas o rutas del servidor.
  console.error(error);
  res.status(500).json({
    error: { codigo: "ERROR_INTERNO", mensaje: "Ha ocurrido un error inesperado" },
  });
}
