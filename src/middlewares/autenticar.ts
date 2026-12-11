/**
 * autenticar.ts
 * Middleware de las rutas privadas: comprueba que la petición lleva un token válido.
 * Se pone en el fichero de rutas antes del controlador. Deja el usuario en
 * res.locals.usuario ({ id, rol }) para los controladores y para autorizar.ts.
 */

import type { NextFunction, Request, Response } from "express";

import { ErrorApi } from "../utilidades/error-api";
import { verificarToken } from "../utilidades/token";

// El cliente manda el token en la cabecera así: Authorization: Bearer <token>
const PREFIJO_BEARER = "Bearer ";

/**
 * Exige que la petición venga de un usuario con sesión iniciada.
 * @throws ErrorApi 401 NO_AUTENTICADO si falta la cabecera o no tiene el formato esperado.
 * @throws ErrorApi 401 TOKEN_CADUCADO o TOKEN_INVALIDO si el token no vale (ver verificarToken).
 */
export function autenticar(req: Request, res: Response, next: NextFunction) {
  // 1. Sin cabecera, o con otro formato, ni siquiera hay token que comprobar.
  const cabecera = req.headers.authorization;
  if (!cabecera || !cabecera.startsWith(PREFIJO_BEARER)) {
    throw new ErrorApi(401, "NO_AUTENTICADO", "Debes iniciar sesión para acceder a este recurso");
  }

  // 2. Nos quedamos con lo que va después de "Bearer ".
  const token = cabecera.slice(PREFIJO_BEARER.length);

  // 3. Si el token no vale, verificarToken lanza el 401 y la petición no sigue.
  //    El usuario sale del propio token, sin consultar la base de datos.
  res.locals.usuario = verificarToken(token);

  // 4. Todo bien: la petición pasa al siguiente middleware o al controlador.
  next();
}
