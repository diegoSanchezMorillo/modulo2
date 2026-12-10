/**
 * app.ts
 * Configuración de la aplicación de Express: middlewares y rutas.
 * No arranca el servidor; eso lo hace servidor.ts, que importa este fichero.
 */

import express from "express";

import { PREFIJO_API } from "./config/constantes";

// 1. Creamos la aplicación. "app" es el objeto al que se le añaden middlewares y rutas.
const app = express();

// 2. Middleware que lee el body de las peticiones con JSON y lo deja como objeto en req.body.
//    Un middleware es una función que se ejecuta en cada petición antes de llegar a la ruta.
app.use(express.json());

// 3. Ruta de prueba para comprobar que la API está viva (health check).
//    _req lleva guion bajo porque no la usamos, pero Express la pasa siempre en primer lugar.
app.get(`${PREFIJO_API}/salud`, (_req, res) => {
  res.status(200).json({ datos: { estado: "ok" } });
});

export default app;
