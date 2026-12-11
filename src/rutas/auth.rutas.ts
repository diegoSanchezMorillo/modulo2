/**
 * auth.rutas.ts
 * Rutas de /auth. Solo la cadena de middlewares y el controlador, sin lógica.
 */

import { Router } from "express";

import { login, registro } from "../controladores/auth.controlador";
import { esquemaLogin, esquemaRegistro } from "../esquemas/auth.esquema";
import { validar } from "../middlewares/validar";

/**
 * @openapi
 * components:
 *   schemas:
 *     Usuario:
 *       type: object
 *       properties:
 *         id:
 *           type: integer
 *           example: 7
 *         nombre:
 *           type: string
 *           example: Ana García
 *         email:
 *           type: string
 *           format: email
 *           example: ana@ejemplo.es
 *         rol:
 *           type: string
 *           enum: [USUARIO, EDITOR, ADMIN]
 *           example: USUARIO
 *         creadoEn:
 *           type: string
 *           format: date-time
 *           example: "2026-12-11T18:11:50.232Z"
 */

const router = Router();

/**
 * @openapi
 * /auth/registro:
 *   post:
 *     summary: Crea una cuenta nueva
 *     description: >
 *       Ruta pública. La cuenta se crea siempre con el rol USUARIO, aunque se envíe
 *       otro rol en el cuerpo.
 *     tags: [Autenticación]
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required: [nombre, email, contrasena]
 *             properties:
 *               nombre:
 *                 type: string
 *                 minLength: 2
 *                 maxLength: 100
 *                 example: Ana García
 *               email:
 *                 type: string
 *                 format: email
 *                 example: ana@ejemplo.es
 *               contrasena:
 *                 type: string
 *                 minLength: 8
 *                 maxLength: 72
 *                 description: Debe incluir al menos un carácter especial.
 *                 example: Segura1234!
 *     responses:
 *       201:
 *         description: Usuario registrado
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 datos:
 *                   $ref: '#/components/schemas/Usuario'
 *                 mensaje:
 *                   type: string
 *                   example: Usuario registrado
 *       409:
 *         description: Ya existe una cuenta con ese email (EMAIL_YA_REGISTRADO)
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/Error'
 *       422:
 *         $ref: '#/components/responses/ErrorValidacion'
 */
router.post("/registro", validar(esquemaRegistro), registro);
/**
 * @openapi
 * /auth/login:
 *   post:
 *     summary: Inicia sesión y devuelve un token JWT
 *     description: >
 *       Ruta pública. El token dura 2 horas y se manda en las rutas privadas con la cabecera
 *       Authorization: Bearer token. Se pega en el botón Authorize de esta página.
 *     tags: [Autenticación]
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required: [email, contrasena]
 *             properties:
 *               email:
 *                 type: string
 *                 format: email
 *                 example: admin@conexionrural.es
 *               contrasena:
 *                 type: string
 *                 example: Prueba1234
 *     responses:
 *       200:
 *         description: Sesión iniciada
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 datos:
 *                   type: object
 *                   properties:
 *                     token:
 *                       type: string
 *                       example: eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...
 *                     usuario:
 *                       $ref: '#/components/schemas/Usuario'
 *                 mensaje:
 *                   type: string
 *                   example: Sesión iniciada
 *       401:
 *         description: Email o contraseña incorrectos (CREDENCIALES_INVALIDAS)
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/Error'
 *       422:
 *         $ref: '#/components/responses/ErrorValidacion'
 */
router.post("/login", validar(esquemaLogin), login);

export default router;
