/**
 * comunes.esquema.ts
 * Esquemas de zod que usan todos los recursos: el :id de la URL y la paginación del listado.
 * Se aplican con validar(esquema, "params") y validar(esquema, "query") en los ficheros de rutas.
 */

import { z } from "zod";

import { LIMITE_MAXIMO, LIMITE_POR_DEFECTO } from "../config/constantes";

// Lo que llega en la URL siempre es texto. z.coerce.number() lo convierte a número:
// "5" pasa a 5 y "abc" falla.
export const esquemaId = z.object({
  id: z.coerce.number().int().positive(),
});

export type DatosId = z.infer<typeof esquemaId>;

// ?pagina=2&limite=10. Si no se indican, se usan los valores por defecto.
export const esquemaPaginacion = z.object({
  pagina: z.coerce.number().int().min(1).default(1),
  limite: z.coerce.number().int().min(1).max(LIMITE_MAXIMO).default(LIMITE_POR_DEFECTO),
});

export type DatosPaginacion = z.infer<typeof esquemaPaginacion>;
