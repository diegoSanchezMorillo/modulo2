/**
 * convocatorias.ts
 * Tres convocatorias de ejemplo, una por cada estado calculado: abierta, próxima y cerrada.
 * Las fechas son relativas a hoy para que el estado salga siempre el mismo.
 */

import { prisma } from "../../src/config/prisma";
import { generarSlug } from "../../src/utilidades/generar-slug";
import { diasDesdeHoy, filasLocalidades, idDe, MapaIds } from "./ayudantes";

/**
 * Crea las convocatorias de ejemplo con sus localidades.
 * @param autorId Id del editor, que es el autor de todas.
 * @param categorias Mapa nombre → id de las categorías.
 * @param localidades Mapa nombre → id de las localidades.
 * @returns La convocatoria abierta, para colgarle un comentario.
 */
export async function crearConvocatorias(
  autorId: number,
  categorias: MapaIds,
  localidades: MapaIds,
) {
  // 1. Abierta y cierra dentro de 5 días: sirve para probar "próximas a cerrar".
  const tituloAbierta = "Ayudas para digitalizar el pequeño comercio rural";
  const abierta = await prisma.convocatoria.create({
    data: {
      titulo: tituloAbierta,
      slug: generarSlug(tituloAbierta),
      descripcion:
        "Subvención para que los comercios de la Sierra Sur puedan comprar equipos " +
        "informáticos, crear su página web o empezar a vender por internet. Pueden pedirla " +
        "los comercios con menos de diez trabajadores.",
      tipo: "SUBVENCION",
      organismo: "Diputación de Sevilla",
      enlace: "https://example.com/ayudas-comercio-rural",
      fechaInicio: diasDesdeHoy(-20),
      fechaLimite: diasDesdeHoy(5),
      autorId,
      categoriaId: idDe(categorias, "Comercio local"),
      // Vale para todas las localidades de la semilla.
      localidades: { create: filasLocalidades(localidades, [...localidades.keys()]) },
    },
  });

  // 2. Próxima: el plazo empieza dentro de 10 días. Sin enlace porque la inscripción es en persona.
  const tituloProxima = "Curso de iniciación a internet para mayores";
  await prisma.convocatoria.create({
    data: {
      titulo: tituloProxima,
      slug: generarSlug(tituloProxima),
      descripcion:
        "Curso gratuito de diez sesiones para mayores de 60 años: usar el móvil, el correo " +
        "electrónico y las videollamadas. Plazas limitadas; la inscripción se hace en persona " +
        "en el Ayuntamiento.",
      tipo: "CURSO",
      organismo: "Ayuntamiento de Martín de la Jara",
      fechaInicio: diasDesdeHoy(10),
      fechaLimite: diasDesdeHoy(25),
      autorId,
      categoriaId: idDe(categorias, "Formación digital"),
      localidades: { create: filasLocalidades(localidades, ["Martín de la Jara"]) },
    },
  });

  // 3. Cerrada hace 10 días: sirve para probar que no se puede editar ni comentar (409).
  const tituloCerrada = "Ayuda para modernizar explotaciones agrarias";
  await prisma.convocatoria.create({
    data: {
      titulo: tituloCerrada,
      slug: generarSlug(tituloCerrada),
      descripcion:
        "Ayuda para comprar maquinaria, mejorar el riego o instalar sistemas de control por " +
        "internet en explotaciones agrícolas y ganaderas.",
      tipo: "AYUDA",
      organismo: "Junta de Andalucía",
      enlace: "https://example.com/ayudas-explotaciones-agrarias",
      fechaInicio: diasDesdeHoy(-60),
      fechaLimite: diasDesdeHoy(-10),
      autorId,
      categoriaId: idDe(categorias, "Agricultura y ganadería"),
      localidades: {
        create: filasLocalidades(localidades, [
          "Algámitas",
          "Villanueva de San Juan",
          "El Saucejo",
        ]),
      },
    },
  });

  return { abierta };
}
