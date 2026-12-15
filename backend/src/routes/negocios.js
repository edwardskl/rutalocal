// CRUD de negocios guardados en PostgreSQL (Fases 2, 4 y 5).
import { Router } from 'express';
import * as db from '../db.js';
import * as cache from '../cache.js';
import { ErrorHttp } from '../errores.js';
import { haversine } from '../geo.js';
import { requiereSesion } from '../middleware/sesion.js';
import { resenasRouter } from './resenas.js';

export const CATEGORIAS = ['cafe', 'restaurante', 'tienda', 'servicios', 'otro'];

// "destacado" no es una columna: se calcula. Un negocio está destacado si pagó y no ha vencido.
const COLUMNAS = `id, nombre, categoria, descripcion, lat, lng, foto_url, usuario_id, destacado_hasta,
  COALESCE(destacado_hasta > now(), false) AS destacado`;

export const negociosRouter = Router();

// Se ejecuta para toda ruta con :id. Si no es un número válido, ni siquiera tocamos la base de datos.
negociosRouter.param('id', (req, res, next, valor) => {
  const id = Number(valor);
  if (!Number.isInteger(id) || id <= 0) return res.status(404).json({ error: 'Negocio no existe' });
  req.negocioId = id;
  next();
});

export function invalidarCacheNegocios() {
  cache.invalidar('negocios:');
}

/** Busca un negocio y verifica que el usuario sea su dueño (o admin). Lanza 404 o 403. */
export async function buscarNegocioPropio(id, usuario) {
  const { rows } = await db.query(`SELECT ${COLUMNAS} FROM negocios WHERE id = $1`, [id]);
  const negocio = rows[0];
  if (!negocio) throw new ErrorHttp(404, 'Negocio no existe');
  if (negocio.usuario_id !== usuario.id && usuario.rol !== 'admin') {
    throw new ErrorHttp(403, 'Este negocio no es tuyo');
  }
  return negocio;
}

function listarTodos(categoria) {
  // La lista se guarda 60 s en la caché del servidor. Ver src/cache.js
  return cache.obtenerOCalcular(`negocios:lista:${categoria ?? 'todas'}`, 60_000, async () => {
    const { rows } = await db.query(
      `SELECT ${COLUMNAS} FROM negocios
       WHERE ($1::text IS NULL OR categoria = $1)
       ORDER BY destacado DESC, nombre`,
      [categoria],
    );
    return rows;
  });
}

function validar(body, { parcial = false } = {}) {
  const errores = [];
  const datos = {};
  const { nombre, categoria, descripcion, lat, lng, foto_url: fotoUrl } = body ?? {};
  const revisar = (valor) => valor !== undefined || !parcial;

  if (revisar(nombre)) {
    if (typeof nombre !== 'string' || nombre.trim().length < 2 || nombre.length > 100) {
      errores.push('nombre debe tener entre 2 y 100 caracteres');
    } else datos.nombre = nombre.trim();
  }
  if (categoria !== undefined) {
    if (!CATEGORIAS.includes(categoria)) errores.push(`categoria debe ser una de: ${CATEGORIAS.join(', ')}`);
    else datos.categoria = categoria;
  }
  if (descripcion !== undefined) {
    if (typeof descripcion !== 'string' || descripcion.length > 500) errores.push('descripcion: máximo 500 caracteres');
    else datos.descripcion = descripcion;
  }
  if (revisar(lat)) {
    if (typeof lat !== 'number' || lat < -90 || lat > 90) errores.push('lat debe ser un número entre -90 y 90');
    else datos.lat = lat;
  }
  if (revisar(lng)) {
    if (typeof lng !== 'number' || lng < -180 || lng > 180) errores.push('lng debe ser un número entre -180 y 180');
    else datos.lng = lng;
  }
  if (fotoUrl !== undefined) {
    if (typeof fotoUrl !== 'string' || !fotoUrl.startsWith('https://')) errores.push('foto_url debe ser una URL https');
    else datos.foto_url = fotoUrl;
  }

  // 400 Bad Request: el cliente mandó datos inválidos
  if (errores.length) throw new ErrorHttp(400, errores.join('; '));
  return datos;
}

// GET /api/negocios?categoria=cafe
negociosRouter.get('/', async (req, res) => {
  const categoria = req.query.categoria || null;
  if (categoria && !CATEGORIAS.includes(categoria)) throw new ErrorHttp(400, 'Categoría inválida');

  // Caché HTTP: "no-cache" NO significa "no guardes". Significa: guárdalo, pero antes de usarlo
  // pregúntame si cambió. Express agrega un header ETag (huella del contenido); el navegador lo
  // reenvía en If-None-Match y, si nada cambió, Express responde 304 Not Modified sin cuerpo.
  // Prueba cambiarlo a 'public, max-age=30' y observa en DevTools → Network qué pasa.
  res.set('Cache-Control', 'no-cache');
  res.json(await listarTodos(categoria));
});

// GET /api/negocios/cerca?lat=19.43&lng=-99.13&km=3
negociosRouter.get('/cerca', async (req, res) => {
  const lat = Number(req.query.lat);
  const lng = Number(req.query.lng);
  const km = Number(req.query.km ?? 5);
  if (!Number.isFinite(lat) || !Number.isFinite(lng)) throw new ErrorHttp(400, 'lat y lng son obligatorios');

  const cercanos = (await listarTodos(null))
    .map((n) => ({ ...n, distancia_km: Math.round(haversine(lat, lng, n.lat, n.lng) * 100) / 100 }))
    .filter((n) => n.distancia_km <= km)
    .sort((a, b) => a.distancia_km - b.distancia_km);
  res.json(cercanos);
});

// GET /api/negocios/mios: solo los negocios del usuario con sesión
negociosRouter.get('/mios', requiereSesion, async (req, res) => {
  const { rows } = await db.query(
    `SELECT ${COLUMNAS}, visitas_semana FROM negocios WHERE usuario_id = $1 ORDER BY id`,
    [req.usuario.id],
  );
  res.set('Cache-Control', 'private, no-store'); // datos personales: que nadie los guarde
  res.json(rows);
});

// GET /api/negocios/:id (además cuenta una visita)
negociosRouter.get('/:id', async (req, res) => {
  const { rows } = await db.query(
    `UPDATE negocios SET visitas_semana = visitas_semana + 1 WHERE id = $1 RETURNING ${COLUMNAS}`,
    [req.negocioId],
  );
  if (!rows[0]) throw new ErrorHttp(404, 'Negocio no existe');
  res.json(rows[0]);
});

// POST /api/negocios
negociosRouter.post('/', requiereSesion, async (req, res) => {
  const d = validar(req.body);
  const { rows } = await db.query(
    `INSERT INTO negocios (nombre, categoria, descripcion, lat, lng, foto_url, usuario_id)
     VALUES ($1, COALESCE($2, 'otro'), COALESCE($3, ''), $4, $5, $6, $7)
     RETURNING ${COLUMNAS}`,
    [d.nombre, d.categoria ?? null, d.descripcion ?? null, d.lat, d.lng, d.foto_url ?? null, req.usuario.id],
  );
  invalidarCacheNegocios(); // la lista cambió: borramos la copia guardada
  res.status(201).location(`/api/negocios/${rows[0].id}`).json(rows[0]); // 201 Created
});

// PUT /api/negocios/:id (solo el dueño o un admin)
negociosRouter.put('/:id', requiereSesion, async (req, res) => {
  await buscarNegocioPropio(req.negocioId, req.usuario); // 404 o 403
  const d = validar(req.body, { parcial: true });
  const { rows } = await db.query(
    `UPDATE negocios SET
       nombre = COALESCE($2, nombre),           categoria = COALESCE($3, categoria),
       descripcion = COALESCE($4, descripcion), lat = COALESCE($5, lat),
       lng = COALESCE($6, lng),                 foto_url = COALESCE($7, foto_url),
       actualizado_en = now()
     WHERE id = $1
     RETURNING ${COLUMNAS}`,
    [req.negocioId, d.nombre ?? null, d.categoria ?? null, d.descripcion ?? null, d.lat ?? null, d.lng ?? null, d.foto_url ?? null],
  );
  // EJERCICIO (Fase 5): aquí falta invalidar la caché. Hoy, si editas el nombre de un negocio,
  // el mapa sigue mostrando el nombre viejo hasta 60 segundos. Pruébalo, y luego arréglalo
  // con una sola línea (mira cómo lo hace POST). El test "todo" de test/negocios.test.js te avisa.
  res.json(rows[0]);
});

// DELETE /api/negocios/:id
// EJERCICIO (Fase 2): impleméntalo.
//   - Requiere sesión, y que el negocio sea del usuario (usa buscarNegocioPropio)
//   - Bórralo con DELETE FROM negocios WHERE id = $1
//   - Invalida la caché
//   - Responde 204 No Content (sin cuerpo): res.status(204).end()
// Pista: el panel /admin (routes/admin.js) ya borra negocios; míralo de ejemplo.
negociosRouter.delete('/:id', (req, res) => {
  res.status(501).json({ error: 'Todavía no implementado (es tu ejercicio)' }); // 501 Not Implemented
});

// Reseñas de un negocio (guardadas en MongoDB): /api/negocios/:id/resenas
negociosRouter.use('/:id/resenas', resenasRouter);
