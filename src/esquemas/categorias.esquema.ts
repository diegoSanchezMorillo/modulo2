/**
 * categorias.esquema.ts
 * Esquema de zod de las categorías. Lo usan las rutas de crear y de editar,
 * y de él sale el tipo que usa categorias.servicio.ts.
 */

import { z } from "zod";

// Un solo esquema para crear y editar: la categoría solo tiene el nombre y en las dos
// acciones es obligatorio. El slug no se pide: lo genera el servicio a partir del nombre.
export const esquemaCategoria = z.object({
  nombre: z.string().trim().min(2).max(100),
});

export type DatosCategoria = z.infer<typeof esquemaCategoria>;
