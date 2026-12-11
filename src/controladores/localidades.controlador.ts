/**
 * localidades.controlador.ts
 * Recibe las peticiones de /localidades, llama al servicio y construye la respuesta.
 * No usa Prisma: eso lo hace localidades.servicio.ts.
 */

import type { Request, Response } from "express";

import type { DatosId, DatosPaginacion } from "../esquemas/comunes.esquema";
import {
  actualizarLocalidad,
  borrarLocalidad,
  crearLocalidad,
  listarLocalidades,
  obtenerLocalidad,
} from "../servicios/localidades.servicio";

/** GET /localidades: listado paginado. Ruta pública. */
export async function listar(_req: Request, res: Response) {
  // 1. La query ya la ha validado el middleware validar y está en res.locals.query.
  const paginacion: DatosPaginacion = res.locals.query;

  const { localidades, total } = await listarLocalidades(paginacion);

  res.status(200).json({
    datos: localidades,
    meta: { pagina: paginacion.pagina, limite: paginacion.limite, total },
  });
}

/** GET /localidades/:id: detalle de una localidad. Ruta pública. */
export async function detalle(_req: Request, res: Response) {
  const { id }: DatosId = res.locals.params;

  const localidad = await obtenerLocalidad(id);

  res.status(200).json({ datos: localidad });
}

/** POST /localidades: crea una localidad. Solo EDITOR y ADMIN. */
export async function crear(req: Request, res: Response) {
  const localidad = await crearLocalidad(req.body);

  // 201 porque se ha creado un recurso nuevo.
  res.status(201).json({ datos: localidad, mensaje: "Localidad creada" });
}

/** PUT /localidades/:id: cambia el nombre de una localidad. Solo EDITOR y ADMIN. */
export async function actualizar(req: Request, res: Response) {
  const { id }: DatosId = res.locals.params;

  const localidad = await actualizarLocalidad(id, req.body);

  res.status(200).json({ datos: localidad, mensaje: "Localidad actualizada" });
}

/** DELETE /localidades/:id: borra una localidad sin contenido. Solo ADMIN. */
export async function borrar(_req: Request, res: Response) {
  const { id }: DatosId = res.locals.params;

  await borrarLocalidad(id);

  // 204: se ha borrado y no hay nada que devolver, por eso no lleva cuerpo.
  res.status(204).send();
}
