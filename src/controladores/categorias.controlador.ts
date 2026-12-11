/**
 * categorias.controlador.ts
 * Recibe las peticiones de /categorias, llama al servicio y construye la respuesta.
 * No usa Prisma: eso lo hace categorias.servicio.ts.
 */

import type { Request, Response } from "express";

import type { DatosId, DatosPaginacion } from "../esquemas/comunes.esquema";
import {
  actualizarCategoria,
  borrarCategoria,
  crearCategoria,
  listarCategorias,
  obtenerCategoria,
} from "../servicios/categorias.servicio";

/** GET /categorias: listado paginado. Ruta pública. */
export async function listar(_req: Request, res: Response) {
  // 1. La query ya la ha validado el middleware validar y está en res.locals.query.
  const paginacion: DatosPaginacion = res.locals.query;

  const { categorias, total } = await listarCategorias(paginacion);

  res.status(200).json({
    datos: categorias,
    meta: { pagina: paginacion.pagina, limite: paginacion.limite, total },
  });
}

/** GET /categorias/:id: detalle de una categoría. Ruta pública. */
export async function detalle(_req: Request, res: Response) {
  const { id }: DatosId = res.locals.params;

  const categoria = await obtenerCategoria(id);

  res.status(200).json({ datos: categoria });
}

/** POST /categorias: crea una categoría. Solo EDITOR y ADMIN. */
export async function crear(req: Request, res: Response) {
  const categoria = await crearCategoria(req.body);

  // 201 porque se ha creado un recurso nuevo.
  res.status(201).json({ datos: categoria, mensaje: "Categoría creada" });
}

/** PUT /categorias/:id: cambia el nombre de una categoría. Solo EDITOR y ADMIN. */
export async function actualizar(req: Request, res: Response) {
  const { id }: DatosId = res.locals.params;

  const categoria = await actualizarCategoria(id, req.body);

  res.status(200).json({ datos: categoria, mensaje: "Categoría actualizada" });
}

/** DELETE /categorias/:id: borra una categoría sin contenido. Solo ADMIN. */
export async function borrar(_req: Request, res: Response) {
  const { id }: DatosId = res.locals.params;

  await borrarCategoria(id);

  // 204: se ha borrado y no hay nada que devolver, por eso no lleva cuerpo.
  res.status(204).send();
}
