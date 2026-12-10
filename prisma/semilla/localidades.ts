/**
 * localidades.ts
 * Localidades de la Sierra Sur que se cargan en la semilla.
 */

import { prisma } from "../../src/config/prisma";
import { MapaIds } from "./ayudantes";

const LOCALIDADES = [
  "Algámitas",
  "Casariche",
  "El Saucejo",
  "Estepa",
  "Los Corrales",
  "Martín de la Jara",
  "Pedrera",
  "Villanueva de San Juan",
];

/**
 * Crea las localidades.
 * @returns Mapa nombre → id, porque publicaciones y convocatorias necesitan los ids que ha dado
 * MySQL y no se conocen hasta crearlas.
 */
export async function crearLocalidades(): Promise<MapaIds> {
  const ids: MapaIds = new Map();

  for (const nombre of LOCALIDADES) {
    const localidad = await prisma.localidad.create({ data: { nombre } });
    ids.set(nombre, localidad.id);
  }

  return ids;
}
