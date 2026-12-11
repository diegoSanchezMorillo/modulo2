/**
 * error-api.ts
 * Error con código HTTP que lanzan los servicios y los middlewares cuando algo no se puede hacer.
 * Lo recoge manejador-errores.ts y lo convierte en la respuesta { error: { codigo, mensaje } }.
 */

/**
 * Error de la API con su código HTTP.
 * Ejemplo: throw new ErrorApi(404, "NO_ENCONTRADA", "La convocatoria no existe");
 */
export class ErrorApi extends Error {
  /** Código de estado HTTP que se devolverá (404, 409, 422…). */
  readonly estado: number;

  /** Código fijo en MAYUSCULAS para que el frontend sepa qué ha pasado sin leer el mensaje. */
  readonly codigo: string;

  /** Información extra opcional, por ejemplo qué campos no pasan la validación. */
  readonly detalles?: unknown;

  /**
   * @param estado Código HTTP.
   * @param codigo Código del error en MAYUSCULAS (NO_ENCONTRADA, SIN_PERMISO…).
   * @param mensaje Texto para quien usa la API, en español.
   * @param detalles Información extra opcional.
   */
  constructor(estado: number, codigo: string, mensaje: string, detalles?: unknown) {
    // super llama al constructor de Error, que guarda el mensaje en this.message.
    super(mensaje);
    this.name = "ErrorApi";
    this.estado = estado;
    this.codigo = codigo;
    this.detalles = detalles;
  }
}
