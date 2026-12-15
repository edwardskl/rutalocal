// Pagos con Stripe Checkout (Fase 7).
//
// Flujo:
//  1. El dueño da clic en "Destacar" → el frontend llama a POST /api/pagos/destacar/:id
//  2. Creamos una "Checkout Session" en Stripe y devolvemos su URL
//  3. El navegador va a esa URL; la persona paga EN la página de Stripe (nosotros nunca vemos la tarjeta)
//  4. Stripe la regresa a nuestra success_url... pero ¡OJO! eso NO prueba que pagó (cualquiera puede
//     abrir esa URL). La confirmación real llega por el webhook: routes/webhooks.js
//
// Tarjeta de prueba: 4242 4242 4242 4242, cualquier fecha futura, cualquier CVC.
import { Router } from 'express';
import { config } from '../config.js';
import { requiereSesion } from '../middleware/sesion.js';
import { stripe } from '../servicios/stripe.js';
import { buscarNegocioPropio } from './negocios.js';
import { ErrorHttp } from '../errores.js';

export const pagosRouter = Router();

pagosRouter.post('/destacar/:id', requiereSesion, async (req, res) => {
  const id = Number(req.params.id);
  if (!Number.isInteger(id) || id <= 0) throw new ErrorHttp(404, 'Negocio no existe');
  const negocio = await buscarNegocioPropio(id, req.usuario);

  const sesion = await stripe().checkout.sessions.create({
    mode: 'payment',
    customer_email: req.usuario.email,
    line_items: [
      {
        quantity: 1,
        price_data: {
          currency: config.stripe.moneda,
          unit_amount: config.stripe.precioDestacadoCentavos,
          product_data: { name: `Negocio destacado 30 días: ${negocio.nombre}` },
        },
      },
    ],
    // metadata: datos nuestros que Stripe nos devolverá en el webhook
    metadata: { negocio_id: String(negocio.id), usuario_id: String(req.usuario.id) },
    success_url: `${config.urlPublica}/mis-negocios?pago=ok`,
    cancel_url: `${config.urlPublica}/mis-negocios?pago=cancelado`,
  });

  res.json({ url: sesion.url });
});
