/**
 * autorizar.ts
 * Middleware de permisos: deja pasar solo a los usuarios cuyo rol está en la lista.
 * Siempre va después de autenticar, que es quien deja el usuario en res.locals.usuario.
 */

import type { NextFunction, Request, Response } from "express";

import type { Rol } from "../generated/prisma/client";
import { ErrorApi } from "../utilidades/error-api";
import type { DatosToken } from "../utilidades/token";

/**
 * Crea un middleware que solo deja pasar a los roles indicados.
 * @param rolesPermitidos Roles con permiso para esta ruta (por ejemplo "EDITOR", "ADMIN").
 * @returns Middleware de Express listo para ponerlo en una ruta, después de autenticar.
 * @throws ErrorApi 401 NO_AUTENTICADO si la ruta no pasó antes por autenticar.
 * @throws ErrorApi 403 SIN_PERMISO si el rol del usuario no está en la lista.
 */
export function autorizar(...rolesPermitidos: Rol[]) {
  return (_req: Request, res: Response, next: NextFunction) => {
    // 1. Si no hay usuario es que falta autenticar en la ruta. Denegamos por seguridad.
    const usuario: DatosToken | undefined = res.locals.usuario;
    if (!usuario) {
      throw new ErrorApi(401, "NO_AUTENTICADO", "Debes iniciar sesión para acceder a este recurso");
    }

    // 2. 403 y no 401: sabemos quién es, pero su rol no le da permiso.
    if (!rolesPermitidos.includes(usuario.rol)) {
      throw new ErrorApi(403, "SIN_PERMISO", "No tienes permiso para realizar esta acción");
    }

    // 3. Tiene el rol necesario: la petición sigue.
    next();
  };
}
