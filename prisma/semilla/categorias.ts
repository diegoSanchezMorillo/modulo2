/**
 * categorias.ts
 * Categorías de ejemplo. El slug se genera con generarSlug, igual que lo hará la API.
 */

import { prisma } from "../../src/config/prisma";
import { generarSlug } from "../../src/utilidades/generar-slug";
import { MapaIds } from "./ayudantes";

const CATEGORIAS = [
  "Formación digital",
  "Agricultura y ganadería",
  "Empleo y emprendimiento",
  "Comercio local",
  "Administración electrónica",
];

/**
 * Crea las categorías con su slug.
 * @returns Mapa nombre → id para asignar la categoría a publicaciones y convocatorias.
 */
export async function crearCategorias(): Promise<MapaIds> {
  const ids: MapaIds = new Map();

  for (const nombre of CATEGORIAS) {
    const categoria = await prisma.categoria.create({
      data: { nombre, slug: generarSlug(nombre) },
    });
    ids.set(nombre, categoria.id);
  }

  return ids;
}
