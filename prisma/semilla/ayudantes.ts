/**
 * ayudantes.ts
 * Funciones pequeñas que usan varios ficheros de la semilla (publicaciones, convocatorias y
 * comentarios), para no repetirlas en cada uno.
 */

const MILISEGUNDOS_DIA = 24 * 60 * 60 * 1000;

/** Mapa nombre → id de lo que ya se ha creado (localidades o categorías). */
export type MapaIds = Map<string, number>;

/**
 * Devuelve la fecha de hoy movida unos días, para que las fechas de ejemplo tengan sentido
 * se ejecute la semilla cuando se ejecute.
 * @param dias Días a sumar (negativo para ir al pasado).
 * @returns La fecha calculada.
 */
export function diasDesdeHoy(dias: number): Date {
  return new Date(Date.now() + dias * MILISEGUNDOS_DIA);
}

/**
 * Busca el id de un nombre en un mapa nombre → id.
 * @param ids Mapa con lo que ya se ha creado.
 * @param nombre Nombre a buscar, por ejemplo "Pedrera".
 * @returns El id que le dio MySQL al crearlo.
 * @throws Error si el nombre no está, que solo puede pasar por una errata al escribir la semilla.
 */
export function idDe(ids: MapaIds, nombre: string): number {
  const id = ids.get(nombre);

  if (id === undefined) {
    throw new Error(`"${nombre}" no está en la semilla`);
  }

  return id;
}

/**
 * Prepara las filas de la tabla intermedia de localidades de una publicación o convocatoria.
 * @param ids Mapa nombre → id de las localidades.
 * @param nombres Localidades a las que afecta.
 * @returns Una fila { localidadId } por cada localidad.
 */
export function filasLocalidades(ids: MapaIds, nombres: string[]) {
  return nombres.map((nombre) => ({ localidadId: idDe(ids, nombre) }));
}
