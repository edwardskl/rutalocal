// POST /api/subidas/foto  { negocioId, tipoContenido }  → { urlSubida, urlPublica }
// Ver src/servicios/s3.js para entender el flujo de URLs prefirmadas.
import { Router } from 'express';
import { requiereSesion } from '../middleware/sesion.js';
import { crearUrlSubida } from '../servicios/s3.js';
import { buscarNegocioPropio } from './negocios.js';
import { ErrorHttp } from '../errores.js';

export const subidasRouter = Router();

subidasRouter.post('/foto', requiereSesion, async (req, res) => {
  const negocioId = Number(req.body?.negocioId);
  if (!Number.isInteger(negocioId) || negocioId <= 0) throw new ErrorHttp(400, 'negocioId es obligatorio');
  await buscarNegocioPropio(negocioId, req.usuario);
  res.json(await crearUrlSubida(negocioId, req.body?.tipoContenido));
});
