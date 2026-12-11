/**
 * categorias.servicio.ts
 * Lógica de negocio de las categorías. Lo llama categorias.controlador.ts y es el único
 * que habla con la base de datos (vía Prisma).
 */

import { prisma } from "../config/prisma";
import type { DatosCategoria } from "../esquemas/categorias.esquema";
import type { DatosPaginacion } from "../esquemas/comunes.esquema";
import { ErrorApi } from "../utilidades/error-api";
import { generarSlug } from "../utilidades/generar-slug";

/**
 * Comprueba que ningún otro registro tenga ese nombre ni ese slug.
 * Dos nombres distintos pueden dar el mismo slug ("Comercio/local" y "Comercio local"),
 * y los dos son únicos en la base de datos, así que se tratan igual que un nombre repetido.
 * @param idExcluido Al editar, la propia categoría, para que no choque consigo misma.
 * @throws ErrorApi 409 si ya existe otra categoría con ese nombre o ese slug.
 */
async function comprobarNoDuplicada(nombre: string, slug: string, idExcluido?: number) {
  const duplicada = await prisma.categoria.findFirst({
    where: { OR: [{ nombre }, { slug }], id: { not: idExcluido } },
  });

  if (duplicada) {
    throw new ErrorApi(409, "CATEGORIA_DUPLICADA", "Ya existe una categoría con ese nombre");
  }
}

/**
 * Devuelve una página de categorías ordenadas por nombre.
 * @param paginacion Página y límite ya validados por zod (esquemaPaginacion).
 * @returns Las categorías de esa página y el total que hay en la base de datos.
 */
export async function listarCategorias({ pagina, limite }: DatosPaginacion) {
  // 1. Las dos consultas no dependen una de la otra, así que se lanzan a la vez.
  //    skip se salta las de las páginas anteriores y take limita cuántas se devuelven.
  const [categorias, total] = await Promise.all([
    prisma.categoria.findMany({
      orderBy: { nombre: "asc" },
      skip: (pagina - 1) * limite,
      take: limite,
    }),
    prisma.categoria.count(),
  ]);

  return { categorias, total };
}

/**
 * Busca una categoría por su id.
 * @throws ErrorApi 404 si no existe.
 */
export async function obtenerCategoria(id: number) {
  const categoria = await prisma.categoria.findUnique({ where: { id } });

  if (!categoria) {
    throw new ErrorApi(404, "NO_ENCONTRADO", "La categoría no existe");
  }

  return categoria;
}

/**
 * Crea una categoría. El slug se genera a partir del nombre.
 * @throws ErrorApi 409 si ya existe otra con ese nombre o ese slug.
 */
export async function crearCategoria(datos: DatosCategoria) {
  // 1. El slug nunca lo manda el cliente: sale siempre del nombre.
  const slug = generarSlug(datos.nombre);

  // 2. Regla que depende de la base de datos, por eso va aquí y no en zod.
  await comprobarNoDuplicada(datos.nombre, slug);

  return prisma.categoria.create({ data: { nombre: datos.nombre, slug } });
}

/**
 * Cambia el nombre de una categoría y vuelve a generar su slug.
 * @throws ErrorApi 404 si no existe.
 * @throws ErrorApi 409 si el nuevo nombre (o su slug) ya lo tiene otra categoría.
 */
export async function actualizarCategoria(id: number, datos: DatosCategoria) {
  // 1. Primero comprobamos que existe, para devolver 404 antes que cualquier otro error.
  await obtenerCategoria(id);

  // 2. El slug sigue siempre al nombre. Se excluye a sí misma de la comprobación,
  //    para poder guardar la categoría con el mismo nombre que ya tenía.
  const slug = generarSlug(datos.nombre);
  await comprobarNoDuplicada(datos.nombre, slug, id);

  return prisma.categoria.update({ where: { id }, data: { nombre: datos.nombre, slug } });
}

/**
 * Borra una categoría que no tenga contenido asociado.
 * @throws ErrorApi 404 si no existe.
 * @throws ErrorApi 409 si tiene publicaciones o convocatorias.
 */
export async function borrarCategoria(id: number) {
  // 1. _count cuenta las publicaciones y convocatorias de la categoría en la misma consulta.
  const categoria = await prisma.categoria.findUnique({
    where: { id },
    include: { _count: { select: { publicaciones: true, convocatorias: true } } },
  });

  if (!categoria) {
    throw new ErrorApi(404, "NO_ENCONTRADO", "La categoría no existe");
  }

  // 2. 409 porque la petición es válida, pero choca con el estado actual: borrarla dejaría
  //    contenido sin categoría. La base de datos también lo impediría (onDelete Restrict),
  //    pero así devolvemos un mensaje claro y no un error interno.
  if (categoria._count.publicaciones > 0 || categoria._count.convocatorias > 0) {
    throw new ErrorApi(
      409,
      "CATEGORIA_CON_CONTENIDO",
      "No se puede borrar una categoría que tiene publicaciones o convocatorias",
    );
  }

  await prisma.categoria.delete({ where: { id } });
}
