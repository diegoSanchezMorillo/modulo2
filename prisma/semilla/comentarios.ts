/**
 * comentarios.ts
 * Tres comentarios del vecino, uno por cada estado de moderación.
 */

import { prisma } from "../../src/config/prisma";
import { diasDesdeHoy } from "./ayudantes";

/**
 * Crea los comentarios de ejemplo.
 * Se fechan hace unos días para que no cuenten en el límite antispam (5 por usuario y hora).
 * @param vecinoId Id del vecino, autor de todos.
 * @param editorId Id del editor, que modera los que ya no están pendientes.
 * @param publicacionId Id de la publicación publicada.
 * @param convocatoriaId Id de la convocatoria abierta.
 */
export async function crearComentarios(
  vecinoId: number,
  editorId: number,
  publicacionId: number,
  convocatoriaId: number,
) {
  // 1. Aprobado: es el único que se ve en público.
  await prisma.comentario.create({
    data: {
      contenido: "Muy buena noticia. ¿Se sabe si abrirán también por la tarde?",
      estado: "APROBADO",
      autorId: vecinoId,
      moderadorId: editorId,
      moderadoEn: diasDesdeHoy(-3),
      publicacionId,
      creadoEn: diasDesdeHoy(-4),
    },
  });

  // 2. Pendiente: todavía sin moderador ni fecha de moderación.
  await prisma.comentario.create({
    data: {
      contenido: "¿Pueden pedir la ayuda los autónomos que no tienen local?",
      autorId: vecinoId,
      convocatoriaId,
      creadoEn: diasDesdeHoy(-2),
    },
  });

  // 3. Rechazado por ser spam.
  await prisma.comentario.create({
    data: {
      contenido: "Gana dinero desde casa, entra en este enlace…",
      estado: "RECHAZADO",
      autorId: vecinoId,
      moderadorId: editorId,
      moderadoEn: diasDesdeHoy(-1),
      publicacionId,
      creadoEn: diasDesdeHoy(-2),
    },
  });
}
