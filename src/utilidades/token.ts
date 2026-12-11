/**
 * token.ts
 * Crea los tokens JWT de la API. Lo usa auth.servicio.ts al hacer login.
 * Más adelante, el middleware autenticar usará aquí la función para verificarlos.
 */

import jwt from "jsonwebtoken";

import { DURACION_TOKEN } from "../config/constantes";
import { entorno } from "../config/entorno";
import type { Rol } from "../generated/prisma/client";

/** Lo que guardamos dentro del token: quién es el usuario y qué rol tiene. */
export type DatosToken = {
  id: number;
  rol: Rol;
};

/**
 * Firma un token JWT para un usuario.
 * @param datos Id y rol del usuario que acaba de iniciar sesión.
 * @returns El token, listo para mandarlo al cliente.
 */
export function firmarToken(datos: DatosToken): string {
  // 1. El contenido (payload) lleva solo el rol. No está cifrado: cualquiera puede leerlo,
  //    así que nunca se mete la contraseña ni nada secreto.
  // 2. El id va en "subject" (la propiedad estándar "sub" de los JWT, que es un texto).
  // 3. La firma se calcula con el secreto del .env: sin él no se puede fabricar un token válido,
  //    y si alguien cambia el contenido, la firma deja de cuadrar.
  // 4. La librería añade sola la fecha de caducidad ("exp") a partir de DURACION_TOKEN.
  return jwt.sign({ rol: datos.rol }, entorno.secretoJwt, {
    subject: String(datos.id),
    expiresIn: DURACION_TOKEN,
  });
}
