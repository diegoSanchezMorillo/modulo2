/**
 * constantes.ts
 * Valores fijos de la API en un solo sitio, para no repetir números ni textos sueltos por el código.
 * Lo importan app.ts y servidor.ts; más adelante también los servicios.
 */

/** Puerto en el que escucha el servidor. Pasará a leerse del .env cuando instalemos dotenv. */
export const PUERTO = 3000;

/** Prefijo común de todas las rutas. El "v1" permite sacar una v2 sin romper a quien use la v1. */
export const PREFIJO_API = "/api/v1";
