/**
 * ruta-no-encontrada.ts
 * Se registra en app.ts después de todas las rutas: si una petición llega hasta aquí es que
 * ninguna ruta la ha atendido, así que se responde 404 con el formato de la API.
 */

import { Request } from "express";

import { ErrorApi } from "../utilidades/error-api";

/** Lanza un 404 indicando qué método y qué ruta se han pedido. */
export function rutaNoEncontrada(req: Request) {
  throw new ErrorApi(
    404,
    "RUTA_NO_ENCONTRADA",
    `No existe la ruta ${req.method} ${req.originalUrl}`,
  );
}
