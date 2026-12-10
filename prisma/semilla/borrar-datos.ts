/**
 * borrar-datos.ts
 * Vacía todas las tablas antes de sembrar, para poder ejecutar la semilla varias veces sin
 * duplicar datos. Solo se usa en desarrollo.
 */

import { prisma } from "../../src/config/prisma";

/**
 * Borra todos los datos de la base de datos.
 * Primero los "hijos" y después los "padres": si se intentara borrar antes una categoría con
 * publicaciones, la FK con Restrict lo impediría.
 */
export async function borrarDatos() {
  await prisma.comentario.deleteMany();
  await prisma.publicacionVersion.deleteMany();
  await prisma.publicacionLocalidad.deleteMany();
  await prisma.convocatoriaLocalidad.deleteMany();
  await prisma.publicacion.deleteMany();
  await prisma.convocatoria.deleteMany();
  await prisma.usuario.deleteMany();
  await prisma.categoria.deleteMany();
  await prisma.localidad.deleteMany();
}
