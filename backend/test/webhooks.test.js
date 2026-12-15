import { test, before, after } from 'node:test';
import assert from 'node:assert/strict';
import { iniciarServidor, firmarEventoStripe } from './ayuda.js';

let api;
let negocio;
before(async () => {
  api = await iniciarServidor();
  const { cookie } = await api.registrar('pagadora@test.com');
  negocio = (await api.pedir('/api/negocios', { method: 'POST', body: { nombre: 'Café Pagado', lat: 19.4, lng: -99.1 }, cookie }))
    .body;
});
after(() => api.cerrar());

const eventoPago = (id) => ({
  id,
  type: 'checkout.session.completed',
  data: {
    object: { payment_status: 'paid', amount_total: 9900, currency: 'mxn', metadata: { negocio_id: String(negocio.id) } },
  },
});

function enviar(evento, firma) {
  const firmado = firmarEventoStripe(evento);
  return api.pedir('/api/webhooks/stripe', {
    method: 'POST',
    body: firmado.payload,
    headers: { 'Content-Type': 'application/json', 'Stripe-Signature': firma ?? firmado.firma },
  });
}

test('un webhook con firma falsa da 400', async () => {
  const r = await enviar(eventoPago('evt_falso'), 't=123,v1=firmafalsa');
  assert.equal(r.status, 400);
});

test('un pago completado destaca el negocio y encola Slack + correo', async () => {
  const r = await enviar(eventoPago('evt_1'));
  assert.equal(r.status, 200);
  assert.equal(r.body.duplicado, false);

  const leido = await api.pedir(`/api/negocios/${negocio.id}`);
  assert.equal(leido.body.destacado, true);

  const { rows } = await api.db.query(`SELECT tipo FROM trabajos WHERE tipo IN ('avisar_slack', 'enviar_correo') ORDER BY id`);
  assert.deepEqual(
    rows.map((t) => t.tipo).slice(-2),
    ['avisar_slack', 'enviar_correo'],
  );
});

test('el mismo evento dos veces NO suma días dos veces (idempotencia)', async () => {
  const antes = (await api.pedir(`/api/negocios/${negocio.id}`)).body.destacado_hasta;
  const r = await enviar(eventoPago('evt_1'));
  assert.equal(r.body.duplicado, true);
  const despues = (await api.pedir(`/api/negocios/${negocio.id}`)).body.destacado_hasta;
  assert.equal(despues, antes);
});

test('los destacados salen primero en la lista', async () => {
  const lista = await api.pedir('/api/negocios');
  assert.equal(lista.body[0].nombre, 'Café Pagado');
});

test('pagar el negocio de otra persona da 403', async () => {
  const { cookie } = await api.registrar('intrusa@test.com');
  const r = await api.pedir(`/api/pagos/destacar/${negocio.id}`, { method: 'POST', cookie });
  assert.equal(r.status, 403);
});
