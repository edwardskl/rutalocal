// Webhooks ENTRANTES: Stripe nos llama cuando pasa algo (Fase 7).
//
// Reglas de oro de los webhooks:
//  1. Verifica la FIRMA. Si no, cualquiera podría mandarnos "ya pagué" falso.
//  2. Sé IDEMPOTENTE. Stripe puede mandar el mismo evento 2+ veces; procesarlo dos veces
//     no debe dar 60 días de destacado en vez de 30. Guardamos el id de cada evento procesado.
//  3. Responde RÁPIDO (200). Lo lento (correos, Slack) va a la cola.
//
// Para probar en tu computadora instala Stripe CLI y corre:
//   stripe listen --forward-to localhost:3000/api/webhooks/stripe
// Te dará un "whsec_..." que va en STRIPE_WEBHOOK_SECRET.
import express, { Router } from 'express';
import * as db from '../db.js';
import { config } from '../config.js';
import { encolar } from '../cola.js';
import { ErrorHttp } from '../errores.js';
import { stripe } from '../servicios/stripe.js';
import { invalidarCacheNegocios } from './negocios.js';

export const webhooksRouter = Router();

// express.raw: necesitamos el cuerpo EXACTO como llegó (bytes) para verificar la firma.
// Por eso este router se registra ANTES de express.json() en app.js.
webhooksRouter.post('/stripe', express.raw({ type: 'application/json' }), async (req, res) => {
  if (!config.stripe.secretoWebhook) throw new ErrorHttp(503, 'Falta STRIPE_WEBHOOK_SECRET en el .env');

  let evento;
  try {
    evento = stripe().webhooks.constructEvent(req.body, req.get('stripe-signature'), config.stripe.secretoWebhook);
  } catch (error) {
    return res.status(400).json({ error: `Firma inválida: ${error.message}` });
  }

  const esNuevo = await db.transaction(async (tx) => {
    // Si el id ya existe, ON CONFLICT DO NOTHING no inserta nada y RETURNING no devuelve filas
    const { rows } = await tx.query(
      'INSERT INTO eventos_stripe (id, tipo) VALUES ($1, $2) ON CONFLICT (id) DO NOTHING RETURNING id',
      [evento.id, evento.type],
    );
    if (rows.length === 0) return false; // ya lo habíamos procesado

    if (evento.type === 'checkout.session.completed') {
      await procesarPagoCompletado(evento.data.object, tx);
    }
    // EJERCICIO (Fase 7): en México mucha gente paga en OXXO. Ese pago NO es inmediato:
    // "checkout.session.completed" llega con payment_status = 'unpaid', y días después Stripe manda
    // "checkout.session.async_payment_succeeded". Manéjalo aquí llamando a procesarPagoCompletado.
    return true;
  });

  if (esNuevo) invalidarCacheNegocios();
  res.json({ recibido: true, duplicado: !esNuevo });
});

async function procesarPagoCompletado(sesion, tx) {
  if (sesion.payment_status !== 'paid') return;
  const negocioId = Number(sesion.metadata?.negocio_id);

  // Si ya estaba destacado, sumamos 30 días a partir de su fecha de vencimiento
  const { rows } = await tx.query(
    `UPDATE negocios n
     SET destacado_hasta = GREATEST(COALESCE(n.destacado_hasta, now()), now()) + interval '30 days'
     FROM usuarios u
     WHERE n.id = $1 AND u.id = n.usuario_id
     RETURNING n.nombre, n.destacado_hasta, u.email, u.idioma`,
    [negocioId],
  );
  const negocio = rows[0];
  if (!negocio) return;

  await encolar('avisar_slack', { texto: `💰 Nuevo negocio destacado: *${negocio.nombre}* (${negocio.email})` }, tx);
  await encolar(
    'enviar_correo',
    {
      plantilla: 'pago_confirmado',
      para: negocio.email,
      idioma: negocio.idioma,
      datos: {
        negocio: negocio.nombre,
        centavos: sesion.amount_total,
        moneda: sesion.currency,
        hasta: negocio.destacado_hasta,
      },
    },
    tx,
  );
}
