/**
 * localidades.servicio.ts
 * Lógica de negocio de las localidades. Lo llama localidades.controlador.ts y es el único
 * que habla con la base de datos (vía Prisma).
 */

import { prisma } from "../config/prisma";
import type { DatosPaginacion } from "../esquemas/comunes.esquema";
import type { DatosLocalidad } from "../esquemas/localidades.esquema";
import { ErrorApi } from "../utilidades/error-api";

/**
 * Comprueba que ninguna otra localidad tenga ese nombre. MySQL compara sin distinguir
 * mayúsculas ni tildes, así que "algamitas" cuenta como "Algámitas".
 * @param idExcluido Al editar, la propia localidad, para que no choque consigo misma.
 * @throws ErrorApi 409 si ya existe otra localidad con ese nombre.
 */
async function comprobarNoDuplicada(nombre: string, idExcluido?: number) {
  const duplicada = await prisma.localidad.findFirst({
    where: { nombre, id: { not: idExcluido } },
  });

  if (duplicada) {
    throw new ErrorApi(409, "LOCALIDAD_DUPLICADA", "Ya existe una localidad con ese nombre");
  }
}

/**
 * Devuelve una página de localidades ordenadas por nombre.
 * @param paginacion Página y límite ya validados por zod (esquemaPaginacion).
 * @returns Las localidades de esa página y el total que hay en la base de datos.
 */
export async function listarLocalidades({ pagina, limite }: DatosPaginacion) {
  // 1. Las dos consultas no dependen una de la otra, así que se lanzan a la vez.
  const [localidades, total] = await Promise.all([
    prisma.localidad.findMany({
      orderBy: { nombre: "asc" },
      skip: (pagina - 1) * limite,
      take: limite,
    }),
    prisma.localidad.count(),
  ]);

  return { localidades, total };
}

/**
 * Busca una localidad por su id.
 * @throws ErrorApi 404 si no existe.
 */
export async function obtenerLocalidad(id: number) {
  const localidad = await prisma.localidad.findUnique({ where: { id } });

  if (!localidad) {
    throw new ErrorApi(404, "NO_ENCONTRADO", "La localidad no existe");
  }

  return localidad;
}

/**
 * Crea una localidad.
 * @throws ErrorApi 409 si ya existe otra con ese nombre.
 */
export async function crearLocalidad(datos: DatosLocalidad) {
  // Regla que depende de la base de datos, por eso va aquí y no en zod.
  await comprobarNoDuplicada(datos.nombre);

  return prisma.localidad.create({ data: { nombre: datos.nombre } });
}

/**
 * Cambia el nombre de una localidad.
 * @throws ErrorApi 404 si no existe.
 * @throws ErrorApi 409 si el nuevo nombre ya lo tiene otra localidad.
 */
export async function actualizarLocalidad(id: number, datos: DatosLocalidad) {
  // 1. Primero comprobamos que existe, para devolver 404 antes que cualquier otro error.
  await obtenerLocalidad(id);

  // 2. Se excluye a sí misma, para poder guardarla con el mismo nombre que ya tenía.
  await comprobarNoDuplicada(datos.nombre, id);

  return prisma.localidad.update({ where: { id }, data: { nombre: datos.nombre } });
}

/**
 * Borra una localidad que no tenga contenido asociado.
 * @throws ErrorApi 404 si no existe.
 * @throws ErrorApi 409 si tiene publicaciones o convocatorias.
 */
export async function borrarLocalidad(id: number) {
  // 1. _count cuenta las filas de las tablas intermedias, es decir, las publicaciones y
  //    convocatorias que mencionan esta localidad.
  const localidad = await prisma.localidad.findUnique({
    where: { id },
    include: { _count: { select: { publicaciones: true, convocatorias: true } } },
  });

  if (!localidad) {
    throw new ErrorApi(404, "NO_ENCONTRADO", "La localidad no existe");
  }

  // 2. 409 porque la petición es válida, pero choca con el estado actual: borrarla dejaría
  //    contenido apuntando a una localidad que no existe. La base de datos también lo
  //    impediría (Restrict), pero así devolvemos un mensaje claro y no un error interno.
  if (localidad._count.publicaciones > 0 || localidad._count.convocatorias > 0) {
    throw new ErrorApi(
      409,
      "LOCALIDAD_CON_CONTENIDO",
      "No se puede borrar una localidad que tiene publicaciones o convocatorias",
    );
  }

  await prisma.localidad.delete({ where: { id } });
}
