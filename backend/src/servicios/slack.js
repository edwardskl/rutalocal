// Avisos a Slack con un "Incoming Webhook" (Fase 7).
// Aquí NOSOTROS llamamos a una URL de Slack (webhook saliente).
// En routes/webhooks.js es al revés: Stripe NOS llama a nosotros (webhook entrante).
import { config } from '../config.js';

export async function avisarSlack(texto) {
  if (!config.slackWebhookUrl) {
    console.log(`💬 [Slack simulado] ${texto}`);
    return;
  }
  const respuesta = await fetch(config.slackWebhookUrl, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ text: texto }),
  });
  // Si Slack falla, lanzamos error para que la cola lo reintente más tarde
  if (!respuesta.ok) throw new Error(`Slack respondió ${respuesta.status}`);
}
