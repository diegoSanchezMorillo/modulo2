/**
 * localidades.rutas.ts
 * Rutas de /localidades. Solo la cadena de middlewares y el controlador, sin lógica.
 * En las rutas privadas, autenticar va primero (401), después autorizar (403) y al final
 * la validación, igual que en categorias.rutas.ts.
 */

import { Router } from "express";

import {
  actualizar,
  borrar,
  crear,
  detalle,
  listar,
} from "../controladores/localidades.controlador";
import { esquemaId, esquemaPaginacion } from "../esquemas/comunes.esquema";
import { esquemaLocalidad } from "../esquemas/localidades.esquema";
import { autenticar } from "../middlewares/autenticar";
import { autorizar } from "../middlewares/autorizar";
import { validar } from "../middlewares/validar";

/**
 * @openapi
 * components:
 *   schemas:
 *     Localidad:
 *       type: object
 *       properties:
 *         id:
 *           type: integer
 *           example: 3
 *         nombre:
 *           type: string
 *           example: Estepa
 *         creadoEn:
 *           type: string
 *           format: date-time
 *           example: "2026-12-10T20:37:18.132Z"
 *         actualizadoEn:
 *           type: string
 *           format: date-time
 *           example: "2026-12-10T20:37:18.132Z"
 */

const router = Router();

/**
 * @openapi
 * /localidades:
 *   get:
 *     summary: Lista las localidades, ordenadas por nombre
 *     description: Ruta pública. Está paginada con ?pagina y ?limite.
 *     tags: [Localidades]
 *     parameters:
 *       - $ref: '#/components/parameters/Pagina'
 *       - $ref: '#/components/parameters/Limite'
 *     responses:
 *       200:
 *         description: Página de localidades
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 datos:
 *                   type: array
 *                   items:
 *                     $ref: '#/components/schemas/Localidad'
 *                 meta:
 *                   $ref: '#/components/schemas/Meta'
 *       422:
 *         $ref: '#/components/responses/ErrorValidacion'
 */
router.get("/", validar(esquemaPaginacion, "query"), listar);

/**
 * @openapi
 * /localidades/{id}:
 *   get:
 *     summary: Muestra una localidad
 *     description: Ruta pública.
 *     tags: [Localidades]
 *     parameters:
 *       - $ref: '#/components/parameters/Id'
 *     responses:
 *       200:
 *         description: La localidad
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 datos:
 *                   $ref: '#/components/schemas/Localidad'
 *       404:
 *         $ref: '#/components/responses/NoEncontrado'
 *       422:
 *         $ref: '#/components/responses/ErrorValidacion'
 */
router.get("/:id", validar(esquemaId, "params"), detalle);

/**
 * @openapi
 * /localidades:
 *   post:
 *     summary: Crea una localidad
 *     description: Solo EDITOR y ADMIN.
 *     tags: [Localidades]
 *     security:
 *       - bearerAuth: []
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required: [nombre]
 *             properties:
 *               nombre:
 *                 type: string
 *                 minLength: 2
 *                 maxLength: 100
 *                 example: Localidad de ejemplo
 *     responses:
 *       201:
 *         description: Localidad creada
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 datos:
 *                   $ref: '#/components/schemas/Localidad'
 *                 mensaje:
 *                   type: string
 *                   example: Localidad creada
 *       401:
 *         $ref: '#/components/responses/NoAutenticado'
 *       403:
 *         $ref: '#/components/responses/SinPermiso'
 *       409:
 *         description: Ya existe una localidad con ese nombre (LOCALIDAD_DUPLICADA)
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/Error'
 *       422:
 *         $ref: '#/components/responses/ErrorValidacion'
 */
router.post("/", autenticar, autorizar("EDITOR", "ADMIN"), validar(esquemaLocalidad), crear);

/**
 * @openapi
 * /localidades/{id}:
 *   put:
 *     summary: Cambia el nombre de una localidad
 *     description: Solo EDITOR y ADMIN.
 *     tags: [Localidades]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - $ref: '#/components/parameters/Id'
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required: [nombre]
 *             properties:
 *               nombre:
 *                 type: string
 *                 minLength: 2
 *                 maxLength: 100
 *                 example: Localidad de ejemplo (editada)
 *     responses:
 *       200:
 *         description: Localidad actualizada
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 datos:
 *                   $ref: '#/components/schemas/Localidad'
 *                 mensaje:
 *                   type: string
 *                   example: Localidad actualizada
 *       401:
 *         $ref: '#/components/responses/NoAutenticado'
 *       403:
 *         $ref: '#/components/responses/SinPermiso'
 *       404:
 *         $ref: '#/components/responses/NoEncontrado'
 *       409:
 *         description: Ya existe otra localidad con ese nombre (LOCALIDAD_DUPLICADA)
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/Error'
 *       422:
 *         $ref: '#/components/responses/ErrorValidacion'
 */
router.put(
  "/:id",
  autenticar,
  autorizar("EDITOR", "ADMIN"),
  validar(esquemaId, "params"),
  validar(esquemaLocalidad),
  actualizar,
);

/**
 * @openapi
 * /localidades/{id}:
 *   delete:
 *     summary: Borra una localidad
 *     description: Solo ADMIN. No se puede borrar si tiene publicaciones o convocatorias.
 *     tags: [Localidades]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - $ref: '#/components/parameters/Id'
 *     responses:
 *       204:
 *         description: Localidad borrada (sin contenido en la respuesta)
 *       401:
 *         $ref: '#/components/responses/NoAutenticado'
 *       403:
 *         $ref: '#/components/responses/SinPermiso'
 *       404:
 *         $ref: '#/components/responses/NoEncontrado'
 *       409:
 *         description: La localidad tiene contenido asociado (LOCALIDAD_CON_CONTENIDO)
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/Error'
 *       422:
 *         $ref: '#/components/responses/ErrorValidacion'
 */
router.delete("/:id", autenticar, autorizar("ADMIN"), validar(esquemaId, "params"), borrar);

export default router;
