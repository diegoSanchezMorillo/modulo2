/**
 * auth.servicio.ts
 * Lógica de negocio de la autenticación. Lo llama auth.controlador.ts y es el único
 * que habla con la base de datos (vía Prisma).
 */

import bcrypt from "bcryptjs";

import { RONDAS_BCRYPT } from "../config/constantes";
import { prisma } from "../config/prisma";
import type { DatosRegistro } from "../esquemas/auth.esquema";
import { ErrorApi } from "../utilidades/error-api";

/**
 * Crea un usuario nuevo con rol USUARIO.
 * @param datos Datos ya validados por zod (esquemaRegistro).
 * @returns El usuario creado, sin la contraseña.
 * @throws ErrorApi 409 si ya existe una cuenta con ese email.
 */
export async function registrarUsuario(datos: DatosRegistro) {
  // 1. La petición es válida, pero choca con lo que ya hay en la base de datos: 409.
  //    Esto va aquí y no en zod porque depende de la BD.
  const usuarioExistente = await prisma.usuario.findUnique({ where: { email: datos.email } });
  if (usuarioExistente) {
    throw new ErrorApi(409, "EMAIL_YA_REGISTRADO", "Ya existe una cuenta con ese email");
  }

  // 2. Guardamos solo el hash. Con bcrypt no se puede volver a la contraseña original.
  const hash = await bcrypt.hash(datos.contrasena, RONDAS_BCRYPT);

  // 3. El rol no se indica: la columna tiene USUARIO por defecto, y así nadie puede
  //    registrarse como ADMIN. Con select decimos qué campos se devuelven, y el hash
  //    no está entre ellos.
  return prisma.usuario.create({
    data: { nombre: datos.nombre, email: datos.email, contrasena: hash },
    select: { id: true, nombre: true, email: true, rol: true, creadoEn: true },
  });
}
