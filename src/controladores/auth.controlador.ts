/**
 * auth.controlador.ts
 * Recibe las peticiones de /auth, llama al servicio y construye la respuesta.
 * No usa Prisma: eso lo hace auth.servicio.ts.
 */

import type { Request, Response } from "express";

import { iniciarSesion, registrarUsuario } from "../servicios/auth.servicio";

/**
 * POST /auth/registro: crea una cuenta nueva. Ruta pública.
 * Responde 201 con el usuario creado.
 */
export async function registro(req: Request, res: Response) {
  // 1. req.body ya lo ha validado y limpiado el middleware validar.
  const usuario = await registrarUsuario(req.body);

  // 2. 201 porque se ha creado un recurso nuevo.
  res.status(201).json({ datos: usuario, mensaje: "Usuario registrado" });
}

/**
 * POST /auth/login: comprueba el email y la contraseña. Ruta pública.
 * Responde 200 con el token y los datos del usuario.
 */
export async function login(req: Request, res: Response) {
  // 1. req.body ya lo ha validado el middleware validar.
  const resultado = await iniciarSesion(req.body);

  // 2. 200 y no 201: no se crea ningún recurso, solo se comprueba quién es.
  res.status(200).json({ datos: resultado, mensaje: "Sesión iniciada" });
}
