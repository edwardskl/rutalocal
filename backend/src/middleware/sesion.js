// Autenticación con JWT guardado en una cookie httpOnly (Fase 4).
//
// ¿Por qué cookie httpOnly y no localStorage?
//   - JavaScript del navegador NO puede leer una cookie httpOnly. Si alguien logra inyectar
//     JS en tu página (ataque XSS), no puede robar la sesión.
//   - Lo que guardes en localStorage, cualquier JS de la página lo puede leer.
//   - sameSite=lax evita que otros sitios manden peticiones POST con tu cookie (CSRF).
import jwt from 'jsonwebtoken';
import { config } from '../config.js';

export const NOMBRE_COOKIE = 'sesion';
const SIETE_DIAS_MS = 7 * 24 * 60 * 60 * 1000;

export function iniciarSesion(res, usuario) {
  const token = jwt.sign({ sub: String(usuario.id), email: usuario.email, rol: usuario.rol }, config.jwtSecret, {
    expiresIn: '7d',
  });
  res.cookie(NOMBRE_COOKIE, token, {
    httpOnly: true,
    secure: config.esProduccion, // en producción solo viaja por HTTPS
    sameSite: 'lax',
    maxAge: SIETE_DIAS_MS,
    path: '/',
  });
}

export function cerrarSesion(res) {
  res.clearCookie(NOMBRE_COOKIE, { path: '/' });
}

/** Lee la sesión si existe, pero no obliga a tenerla. Deja req.usuario o null. */
export function leerSesion(req, res, next) {
  req.usuario = null;
  const token = req.cookies?.[NOMBRE_COOKIE];
  if (token) {
    try {
      const datos = jwt.verify(token, config.jwtSecret);
      req.usuario = { id: Number(datos.sub), email: datos.email, rol: datos.rol };
    } catch {
      // token vencido o alterado: lo tratamos como si no hubiera sesión
    }
  }
  next();
}

/** 401 Unauthorized: no sabemos quién eres. */
export function requiereSesion(req, res, next) {
  if (!req.usuario) return res.status(401).json({ error: 'Necesitas iniciar sesión' });
  next();
}

/** 403 Forbidden: sabemos quién eres, pero no tienes permiso. */
export function requiereRol(rol) {
  return (req, res, next) => {
    if (!req.usuario) return res.status(401).json({ error: 'Necesitas iniciar sesión' });
    if (req.usuario.rol !== rol) return res.status(403).json({ error: 'No tienes permiso' });
    next();
  };
}
