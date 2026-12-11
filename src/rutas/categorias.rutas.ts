/**
 * categorias.rutas.ts
 * Rutas de /categorias. Solo la cadena de middlewares y el controlador, sin lógica.
 * En las rutas privadas, autenticar va primero (si no hay sesión, 401) y después autorizar
 * (si el rol no vale, 403). La validación va al final, así que alguien sin permiso nunca
 * llega a ver los errores de validación.
 */

import { Router } from "express";

import {
  actualizar,
  borrar,
  crear,
  detalle,
  listar,
} from "../controladores/categorias.controlador";
import { esquemaCategoria } from "../esquemas/categorias.esquema";
import { esquemaId, esquemaPaginacion } from "../esquemas/comunes.esquema";
import { autenticar } from "../middlewares/autenticar";
import { autorizar } from "../middlewares/autorizar";
import { validar } from "../middlewares/validar";

/**
 * @openapi
 * components:
 *   schemas:
 *     Categoria:
 *       type: object
 *       properties:
 *         id:
 *           type: integer
 *           example: 6
 *         nombre:
 *           type: string
 *           example: Formación digital
 *         slug:
 *           type: string
 *           example: formacion-digital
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
 * /categorias:
 *   get:
 *     summary: Lista las categorías, ordenadas por nombre
 *     description: Ruta pública. Está paginada con ?pagina y ?limite.
 *     tags: [Categorías]
 *     parameters:
 *       - $ref: '#/components/parameters/Pagina'
 *       - $ref: '#/components/parameters/Limite'
 *     responses:
 *       200:
 *         description: Página de categorías
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 datos:
 *                   type: array
 *                   items:
 *                     $ref: '#/components/schemas/Categoria'
 *                 meta:
 *                   $ref: '#/components/schemas/Meta'
 *       422:
 *         $ref: '#/components/responses/ErrorValidacion'
 */
router.get("/", validar(esquemaPaginacion, "query"), listar);

/**
 * @openapi
 * /categorias/{id}:
 *   get:
 *     summary: Muestra una categoría
 *     description: Ruta pública.
 *     tags: [Categorías]
 *     parameters:
 *       - $ref: '#/components/parameters/Id'
 *     responses:
 *       200:
 *         description: La categoría
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 datos:
 *                   $ref: '#/components/schemas/Categoria'
 *       404:
 *         $ref: '#/components/responses/NoEncontrado'
 *       422:
 *         $ref: '#/components/responses/ErrorValidacion'
 */
router.get("/:id", validar(esquemaId, "params"), detalle);

/**
 * @openapi
 * /categorias:
 *   post:
 *     summary: Crea una categoría
 *     description: Solo EDITOR y ADMIN. El slug se genera a partir del nombre.
 *     tags: [Categorías]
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
 *                 example: Turismo rural
 *     responses:
 *       201:
 *         description: Categoría creada
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 datos:
 *                   $ref: '#/components/schemas/Categoria'
 *                 mensaje:
 *                   type: string
 *                   example: Categoría creada
 *       401:
 *         $ref: '#/components/responses/NoAutenticado'
 *       403:
 *         $ref: '#/components/responses/SinPermiso'
 *       409:
 *         description: Ya existe una categoría con ese nombre (CATEGORIA_DUPLICADA)
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/Error'
 *       422:
 *         $ref: '#/components/responses/ErrorValidacion'
 */
router.post("/", autenticar, autorizar("EDITOR", "ADMIN"), validar(esquemaCategoria), crear);

/**
 * @openapi
 * /categorias/{id}:
 *   put:
 *     summary: Cambia el nombre de una categoría
 *     description: Solo EDITOR y ADMIN. El slug se vuelve a generar a partir del nuevo nombre.
 *     tags: [Categorías]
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
 *                 example: Turismo y ocio rural
 *     responses:
 *       200:
 *         description: Categoría actualizada
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 datos:
 *                   $ref: '#/components/schemas/Categoria'
 *                 mensaje:
 *                   type: string
 *                   example: Categoría actualizada
 *       401:
 *         $ref: '#/components/responses/NoAutenticado'
 *       403:
 *         $ref: '#/components/responses/SinPermiso'
 *       404:
 *         $ref: '#/components/responses/NoEncontrado'
 *       409:
 *         description: Ya existe otra categoría con ese nombre (CATEGORIA_DUPLICADA)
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
  validar(esquemaCategoria),
  actualizar,
);

/**
 * @openapi
 * /categorias/{id}:
 *   delete:
 *     summary: Borra una categoría
 *     description: Solo ADMIN. No se puede borrar si tiene publicaciones o convocatorias.
 *     tags: [Categorías]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - $ref: '#/components/parameters/Id'
 *     responses:
 *       204:
 *         description: Categoría borrada (sin contenido en la respuesta)
 *       401:
 *         $ref: '#/components/responses/NoAutenticado'
 *       403:
 *         $ref: '#/components/responses/SinPermiso'
 *       404:
 *         $ref: '#/components/responses/NoEncontrado'
 *       409:
 *         description: La categoría tiene contenido asociado (CATEGORIA_CON_CONTENIDO)
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/Error'
 *       422:
 *         $ref: '#/components/responses/ErrorValidacion'
 */
router.delete("/:id", autenticar, autorizar("ADMIN"), validar(esquemaId, "params"), borrar);

export default router;
