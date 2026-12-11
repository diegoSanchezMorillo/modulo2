/**
 * auth.rutas.ts
 * Rutas de /auth. Solo la cadena de middlewares y el controlador, sin lógica.
 */

import { Router } from "express";

import { login, registro } from "../controladores/auth.controlador";
import { esquemaLogin, esquemaRegistro } from "../esquemas/auth.esquema";
import { validar } from "../middlewares/validar";

const router = Router();

router.post("/registro", validar(esquemaRegistro), registro);
router.post("/login", validar(esquemaLogin), login);

export default router;
