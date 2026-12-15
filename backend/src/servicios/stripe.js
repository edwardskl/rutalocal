// Cliente de Stripe (Fase 7). Usa SIEMPRE claves de prueba (sk_test_...) mientras aprendes.
import Stripe from 'stripe';
import { config } from '../config.js';
import { ErrorHttp } from '../errores.js';

let cliente;

export function stripe() {
  if (!config.stripe.claveSecreta) {
    throw new ErrorHttp(503, 'Pagos no configurados: falta STRIPE_SECRET_KEY en el .env');
  }
  cliente ??= new Stripe(config.stripe.claveSecreta);
  return cliente;
}
