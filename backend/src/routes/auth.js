// Registro, login y logout (Fase 4).
import { Router } from 'express';
import bcrypt from 'bcryptjs';
import * as db from '../db.js';
import { config } from '../config.js';
import { encolar } from '../cola.js';
import { ErrorHttp } from '../errores.js';
import { iniciarSesion, cerrarSesion, requiereSesion } from '../middleware/sesion.js';

export const authRouter = Router();

const IDIOMAS = ['es', 'en'];
const EMAIL_VALIDO = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const COLUMNAS_USUARIO = 'id, email, idioma, rol';

// POST /api/auth/registro  { email, password, idioma }
authRouter.post('/registro', async (req, res) => {
  const { email, password, idioma = 'es' } = req.body ?? {};
  if (typeof email !== 'string' || !EMAIL_VALIDO.test(email)) throw new ErrorHttp(400, 'Correo inválido');
  if (typeof password !== 'string' || password.length < 8) {
    throw new ErrorHttp(400, 'La contraseña debe tener al menos 8 caracteres');
  }
  if (!IDIOMAS.includes(idioma)) throw new ErrorHttp(400, 'Idioma inválido');

  // Nunca guardes la contraseña: guarda un hash. bcrypt además le agrega "sal" y es lento a propósito,
  // para que adivinar contraseñas por fuerza bruta cueste muchísimo.
  const hash = await bcrypt.hash(password, 10);
  const correo = email.trim().toLowerCase();

  let usuario;
  try {
    usuario = await db.transaction(async (tx) => {
      const { rows } = await tx.query(
        `INSERT INTO usuarios (email, password_hash, idioma) VALUES ($1, $2, $3) RETURNING ${COLUMNAS_USUARIO}`,
        [correo, hash, idioma],
      );
      // Encolamos el correo de bienvenida en la MISMA transacción
      await encolar(
        'enviar_correo',
        { plantilla: 'bienvenida', para: correo, idioma, datos: { email: correo, url: config.urlPublica } },
        tx,
      );
      return rows[0];
    });
  } catch (error) {
    // 23505 = violación de UNIQUE en PostgreSQL (el email ya existe)
    if (error.code === '23505') throw new ErrorHttp(409, 'Ese correo ya está registrado'); // 409 Conflict
    throw error;
  }

  iniciarSesion(res, usuario);
  res.status(201).json(usuario);
});

// POST /api/auth/login  { email, password }
authRouter.post('/login', async (req, res) => {
  const { email, password } = req.body ?? {};
  const { rows } = await db.query(`SELECT ${COLUMNAS_USUARIO}, password_hash FROM usuarios WHERE email = $1`, [
    String(email ?? '').trim().toLowerCase(),
  ]);
  const usuario = rows[0];
  const correcta = usuario && (await bcrypt.compare(String(password ?? ''), usuario.password_hash));

  // Mismo mensaje si el correo no existe o si la contraseña está mal:
  // así nadie puede averiguar qué correos están registrados.
  if (!correcta) throw new ErrorHttp(401, 'Correo o contraseña incorrectos');

  delete usuario.password_hash;
  iniciarSesion(res, usuario);
  res.json(usuario);
});

// POST /api/auth/logout
authRouter.post('/logout', (req, res) => {
  cerrarSesion(res);
  res.status(204).end();
});

// GET /api/auth/yo: ¿quién soy? El frontend lo llama al cargar para saber si hay sesión.
authRouter.get('/yo', requiereSesion, async (req, res) => {
  const { rows } = await db.query(`SELECT ${COLUMNAS_USUARIO} FROM usuarios WHERE id = $1`, [req.usuario.id]);
  if (!rows[0]) {
    cerrarSesion(res);
    throw new ErrorHttp(401, 'La cuenta ya no existe');
  }
  res.set('Cache-Control', 'private, no-store');
  res.json(rows[0]);
});

// PATCH /api/auth/yo  { idioma }: guarda el idioma preferido (para los correos)
authRouter.patch('/yo', requiereSesion, async (req, res) => {
  const { idioma } = req.body ?? {};
  if (!IDIOMAS.includes(idioma)) throw new ErrorHttp(400, 'Idioma inválido');
  const { rows } = await db.query(`UPDATE usuarios SET idioma = $2 WHERE id = $1 RETURNING ${COLUMNAS_USUARIO}`, [
    req.usuario.id,
    idioma,
  ]);
  res.json(rows[0]);
});
