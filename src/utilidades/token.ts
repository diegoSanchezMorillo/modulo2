/**
 * token.ts
 * Crea los tokens JWT de la API. Lo usa auth.servicio.ts al hacer login.
 * El middleware autenticar.ts usa verificarToken para comprobarlos en las rutas privadas.
 */

import jwt from "jsonwebtoken";

import { DURACION_TOKEN } from "../config/constantes";
import { entorno } from "../config/entorno";
import { Rol } from "../generated/prisma/client";
import { ErrorApi } from "./error-api";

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

/**
 * Comprueba que un token es auténtico y no ha caducado.
 * @param token El token JWT que ha mandado el cliente.
 * @returns El id y el rol del usuario que lleva dentro.
 * @throws ErrorApi 401 TOKEN_CADUCADO si ha pasado su fecha de caducidad.
 * @throws ErrorApi 401 TOKEN_INVALIDO si la firma no cuadra o el contenido no es el esperado.
 */
export function verificarToken(token: string): DatosToken {
  try {
    // 1. verify comprueba la firma con el secreto y la fecha de caducidad. Si algo falla,
    //    lanza un error. Indicamos el algoritmo para que solo valga el que usamos al firmar.
    const contenido = jwt.verify(token, entorno.secretoJwt, { algorithms: ["HS256"] });

    // 2. verify puede devolver un texto o un objeto. Un token nuestro siempre es un objeto
    //    con "sub" (el id) y "rol". Se comprueba para que TypeScript sepa lo que hay dentro.
    if (typeof contenido === "string") {
      throw new ErrorApi(401, "TOKEN_INVALIDO", "El token no es válido");
    }

    const id = Number(contenido.sub);
    const rol: unknown = contenido.rol;

    if (!Number.isInteger(id) || !Object.values(Rol).includes(rol as Rol)) {
      throw new ErrorApi(401, "TOKEN_INVALIDO", "El token no es válido");
    }

    return { id, rol: rol as Rol };
  } catch (error) {
    // 3. Los ErrorApi de arriba se dejan pasar tal cual.
    if (error instanceof ErrorApi) {
      throw error;
    }

    // 4. Un token caducado se distingue del resto para que el frontend pueda decir
    //    "tu sesión ha caducado". TokenExpiredError va primero porque es un caso
    //    particular de JsonWebTokenError.
    if (error instanceof jwt.TokenExpiredError) {
      throw new ErrorApi(401, "TOKEN_CADUCADO", "La sesión ha caducado, inicia sesión de nuevo");
    }

    throw new ErrorApi(401, "TOKEN_INVALIDO", "El token no es válido");
  }
}
