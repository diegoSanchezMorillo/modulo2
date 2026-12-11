/**
 * validar.ts
 * Middleware que comprueba con zod los datos de entrada de una petición (body, params o query).
 * Se pone en los ficheros de rutas antes del controlador. Si los datos no son válidos lanza un
 * ErrorApi 422 que recoge manejador-errores.ts.
 */

import type { NextFunction, Request, Response } from "express";
import { z } from "zod";

import { ErrorApi } from "../utilidades/error-api";

// Mensajes de error de zod en español. Se ejecuta una vez al cargar el fichero
// y vale para todos los esquemas de la aplicación.
z.config(z.locales.es());

type OrigenDatos = "body" | "params" | "query";

/**
 * Crea un middleware que valida una parte de la petición con un esquema de zod.
 * @param esquema Esquema de zod con la forma que deben tener los datos.
 * @param origen Parte de la petición que se valida. Por defecto, el body.
 * @returns Middleware de Express listo para ponerlo en una ruta.
 * @throws ErrorApi 422 ERROR_VALIDACION con la lista de campos que fallan.
 */
export function validar(esquema: z.ZodType, origen: OrigenDatos = "body") {
  return (req: Request, res: Response, next: NextFunction) => {
    // 1. safeParse no lanza excepciones: devuelve { success, data } o { success, error }.
    const resultado = esquema.safeParse(req[origen]);

    // 2. Datos no válidos: 422 porque la petición se entiende, pero su contenido no cumple
    //    las reglas. Devolvemos cada fallo con el campo y el mensaje para que el frontend
    //    pueda pintarlo junto a su input. Si el path viene vacío, el fallo es de todo el objeto
    //    (por ejemplo, no llega body), así que ponemos el origen como campo.
    if (!resultado.success) {
      const detalles = resultado.error.issues.map((fallo) => ({
        campo: fallo.path.length > 0 ? fallo.path.map(String).join(".") : origen,
        mensaje: fallo.message,
      }));
      throw new ErrorApi(422, "ERROR_VALIDACION", "Datos no válidos", detalles);
    }

    // 3. Guardamos los datos ya validados: sin campos de más y con los tipos convertidos.
    //    El body se puede sustituir. params y query van a res.locals, el sitio que Express
    //    reserva para pasar datos entre middlewares (en Express 5 req.query es de solo lectura).
    if (origen === "body") {
      req.body = resultado.data;
    } else {
      res.locals[origen] = resultado.data;
    }

    next();
  };
}
