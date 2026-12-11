/**
 * localidades.esquema.ts
 * Esquema de zod de las localidades. Lo usan las rutas de crear y de editar,
 * y de él sale el tipo que usa localidades.servicio.ts.
 */

import { z } from "zod";

// Un solo esquema para crear y editar: la localidad solo tiene el nombre y en las dos
// acciones es obligatorio.
export const esquemaLocalidad = z.object({
  nombre: z.string().trim().min(2).max(100),
});

export type DatosLocalidad = z.infer<typeof esquemaLocalidad>;
