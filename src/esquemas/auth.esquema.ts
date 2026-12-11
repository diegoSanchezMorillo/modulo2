/**
 * auth.esquema.ts
 * Esquemas de zod de la autenticación. Los usa el middleware validar en auth.rutas.ts
 * y de ellos salen los tipos que usa auth.servicio.ts.
 */

import { z } from "zod";

export const esquemaRegistro = z.object({
  nombre: z.string().trim().min(2).max(100),
  // Primero se limpia (trim y minúsculas) y después se comprueba que sea un email. Así
  // "  Ana@Mail.ES " se guarda como "ana@mail.es" y no hay dos cuentas para la misma persona.
  email: z.string().trim().toLowerCase().pipe(z.email().max(255)),
  // El máximo es 72 porque bcrypt solo lee los primeros 72 bytes de la contraseña.
  // Carácter especial = cualquiera que no sea letra ni número (\p{L} y \p{N} incluyen tildes y ñ).
  contrasena: z
    .string()
    .min(8)
    .max(72)
    .regex(/[^\p{L}\p{N}]/u, "La contraseña debe tener al menos un carácter especial"),
});

// El tipo sale del esquema, así no hay que escribirlo dos veces.
export type DatosRegistro = z.infer<typeof esquemaRegistro>;

export const esquemaLogin = z.object({
  // Se limpia igual que en el registro, para que "Ana@Mail.ES" encuentre a "ana@mail.es".
  email: z.string().trim().toLowerCase().pipe(z.email()),
  // Aquí solo se pide que haya algo escrito. Las reglas de longitud y carácter especial son
  // para crear contraseñas; al entrar solo se compara con el hash guardado.
  contrasena: z.string().min(1).max(72),
});

export type DatosLogin = z.infer<typeof esquemaLogin>;
