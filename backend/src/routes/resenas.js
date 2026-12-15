// Reseñas de un negocio, guardadas en MongoDB: /api/negocios/:id/resenas
import { Router } from 'express';
import mongoose from 'mongoose';
import * as db from '../db.js';
import { ErrorHttp } from '../errores.js';
import { conectarMongo, Resena } from '../mongo.js';
import { requiereSesion } from '../middleware/sesion.js';

// mergeParams: para poder leer req.params.id que viene de la ruta "padre"
export const resenasRouter = Router({ mergeParams: true });

function idNegocio(req) {
  const id = Number(req.params.id);
  if (!Number.isInteger(id) || id <= 0) throw new ErrorHttp(404, 'Negocio no existe');
  return id;
}

resenasRouter.get('/', async (req, res) => {
  const negocioId = idNegocio(req);
  await conectarMongo();

  const [resenas, [resumen]] = await Promise.all([
    Resena.find({ negocioId }).sort({ creadaEn: -1 }).limit(50).lean(),
    // Aggregation pipeline: el "GROUP BY" de Mongo
    Resena.aggregate([
      { $match: { negocioId } },
      { $group: { _id: null, promedio: { $avg: '$estrellas' }, total: { $sum: 1 } } },
    ]),
  ]);

  res.json({
    promedio: resumen ? Math.round(resumen.promedio * 10) / 10 : null,
    total: resumen?.total ?? 0,
    resenas,
  });
});

resenasRouter.post('/', requiereSesion, async (req, res) => {
  const negocioId = idNegocio(req);
  await conectarMongo();

  // El negocio vive en Postgres y la reseña en Mongo: no hay llave foránea que nos proteja,
  // así que verificamos a mano que el negocio exista.
  const { rows } = await db.query('SELECT id FROM negocios WHERE id = $1', [negocioId]);
  if (!rows[0]) throw new ErrorHttp(404, 'Negocio no existe');

  try {
    const resena = await Resena.create({
      negocioId,
      usuarioId: req.usuario.id,
      autor: req.usuario.email.split('@')[0],
      estrellas: req.body?.estrellas,
      texto: req.body?.texto,
    });
    res.status(201).json(resena);
  } catch (error) {
    if (error instanceof mongoose.Error.ValidationError) throw new ErrorHttp(400, error.message);
    if (error.code === 11000) throw new ErrorHttp(409, 'Ya dejaste una reseña para este negocio');
    throw error;
  }
});
