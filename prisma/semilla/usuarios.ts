/**
 * usuarios.ts
 * Un usuario de prueba por rol. El editor y el admin solo se pueden crear así, porque por la API
 * cualquier registro nuevo es USUARIO.
 */

import bcrypt from "bcryptjs";

import { RONDAS_BCRYPT } from "../../src/config/constantes";
import { prisma } from "../../src/config/prisma";

// Contraseña de los tres usuarios de prueba. Está en el README para poder hacer login.
const CONTRASENA_PRUEBA = "Prueba1234";

/**
 * Crea el admin, el editor y el vecino, todos con la contraseña de prueba guardada como hash.
 * @returns Los tres usuarios creados, para usar sus ids en el contenido.
 */
export async function crearUsuarios() {
  // Se calcula el hash una sola vez: bcrypt es lento a propósito y los tres usan la misma.
  const contrasena = await bcrypt.hash(CONTRASENA_PRUEBA, RONDAS_BCRYPT);

  const admin = await prisma.usuario.create({
    data: {
      nombre: "Administración Conexión Rural",
      email: "admin@conexionrural.es",
      contrasena,
      rol: "ADMIN",
    },
  });

  const editor = await prisma.usuario.create({
    data: {
      nombre: "Equipo editorial",
      email: "editor@conexionrural.es",
      contrasena,
      rol: "EDITOR",
    },
  });

  // Sin rol: se queda con el valor por defecto, USUARIO, como cualquier vecino que se registre.
  const vecino = await prisma.usuario.create({
    data: {
      nombre: "Vecino de prueba",
      email: "vecino@conexionrural.es",
      contrasena,
    },
  });

  return { admin, editor, vecino };
}
