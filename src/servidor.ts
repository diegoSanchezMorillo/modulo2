/**
 * servidor.ts
 * Punto de arranque de la API: pone a escuchar la aplicación configurada en app.ts.
 * Es el fichero que ejecutan "npm run dev" (con tsx) y "npm start" (ya compilado).
 */

import app from "./app";
import { entorno } from "./config/entorno";

// Arrancamos el servidor. La función se ejecuta una vez, cuando ya está escuchando.
app.listen(entorno.puerto, () => {
  console.log(`Servidor escuchando en http://localhost:${entorno.puerto}`);
});
