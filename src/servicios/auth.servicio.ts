/**
 * auth.servicio.ts
 * Lógica de negocio de la autenticación. Lo llama auth.controlador.ts y es el único
 * que habla con la base de datos (vía Prisma).
 */

import bcrypt from "bcryptjs";

import { RONDAS_BCRYPT } from "../config/constantes";
import { prisma } from "../config/prisma";
import type { DatosLogin, DatosRegistro } from "../esquemas/auth.esquema";
import { ErrorApi } from "../utilidades/error-api";
import { firmarToken } from "../utilidades/token";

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

/**
 * Comprueba las credenciales y, si son correctas, devuelve un token JWT.
 * @param datos Email y contraseña ya validados por zod (esquemaLogin).
 * @returns El token y los datos públicos del usuario (sin la contraseña).
 * @throws ErrorApi 401 si el email no existe o la contraseña no coincide.
 */
export async function iniciarSesion(datos: DatosLogin) {
  // 1. Buscamos al usuario por su email (único en la tabla).
  const usuario = await prisma.usuario.findUnique({ where: { email: datos.email } });

  // 2. compare hashea la contraseña recibida y la compara con el hash guardado.
  //    Si el usuario no existe, no hay nada que comparar.
  const contrasenaCorrecta = usuario
    ? await bcrypt.compare(datos.contrasena, usuario.contrasena)
    : false;

  // 3. Mismo error y mismo mensaje para "email que no existe" y "contraseña incorrecta":
  //    así nadie puede usar el login para averiguar qué emails tienen cuenta.
  //    401 porque no se ha podido comprobar quién es.
  if (!usuario || !contrasenaCorrecta) {
    throw new ErrorApi(401, "CREDENCIALES_INVALIDAS", "Email o contraseña incorrectos");
  }

  // 4. Al token solo van el id y el rol. La respuesta se monta a mano, campo a campo,
  //    para que el hash de la contraseña no pueda salir por descuido.
  const token = firmarToken({ id: usuario.id, rol: usuario.rol });

  return {
    token,
    usuario: {
      id: usuario.id,
      nombre: usuario.nombre,
      email: usuario.email,
      rol: usuario.rol,
      creadoEn: usuario.creadoEn,
    },
  };
}
