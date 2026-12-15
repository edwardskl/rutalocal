import { test, before, after } from 'node:test';
import assert from 'node:assert/strict';
import { iniciarServidor } from './ayuda.js';

let api;
let cola;
before(async () => {
  api = await iniciarServidor();
  cola = await import('../src/cola.js');
});
after(() => api.cerrar());

const estado = async (tipo) =>
  (await api.db.query('SELECT estado, intentos, ultimo_error, ejecutar_en > now() AS en_espera FROM trabajos WHERE tipo = $1', [tipo]))
    .rows[0];

test('un trabajo exitoso queda como "hecho"', async () => {
  const recibidos = [];
  await cola.encolar('saludar', { nombre: 'Ana' });
  const t = await cola.procesarSiguiente({ saludar: async (p) => recibidos.push(p.nombre) });
  assert.equal(t.estado, 'hecho');
  assert.deepEqual(recibidos, ['Ana']);
  assert.equal((await estado('saludar')).estado, 'hecho');
});

test('si no hay trabajos devuelve null', async () => {
  assert.equal(await cola.procesarSiguiente({}), null);
});

test('un trabajo que falla se reintenta más tarde, y tras 5 intentos queda en "error"', async () => {
  await cola.encolar('fallar', {});
  const manejadores = { fallar: async () => { throw new Error('Gmail no responde'); } };

  await cola.procesarSiguiente(manejadores);
  let e = await estado('fallar');
  assert.equal(e.estado, 'pendiente');
  assert.equal(e.intentos, 1);
  assert.equal(e.ultimo_error, 'Gmail no responde');
  assert.equal(e.en_espera, true); // no se reintenta de inmediato

  // Adelantamos el reloj a mano para simular que pasó el tiempo de espera
  for (let i = 2; i <= cola.MAX_INTENTOS; i++) {
    await api.db.query(`UPDATE trabajos SET ejecutar_en = now() WHERE tipo = 'fallar'`);
    await cola.procesarSiguiente(manejadores);
  }
  e = await estado('fallar');
  assert.equal(e.estado, 'error');
  assert.equal(e.intentos, cola.MAX_INTENTOS);
});

test('resumen semanal: un correo por dueño y reinicia las visitas', async () => {
  const { cookie } = await api.registrar('duena@test.com', 'en');
  const { body: n } = await api.pedir('/api/negocios', {
    method: 'POST',
    body: { nombre: 'Florería', lat: 19.4, lng: -99.1 },
    cookie,
  });
  await api.pedir(`/api/negocios/${n.id}`);
  await api.pedir(`/api/negocios/${n.id}`);

  const { encolarResumenesSemanales } = await import('../src/resumen.js');
  assert.equal(await encolarResumenesSemanales(), 1);

  const { rows } = await api.db.query(`SELECT payload FROM trabajos WHERE payload->>'plantilla' = 'resumen_semanal'`);
  assert.equal(rows[0].payload.datos.visitas, 2);
  const { rows: negocio } = await api.db.query('SELECT visitas_semana FROM negocios WHERE id = $1', [n.id]);
  assert.equal(negocio[0].visitas_semana, 0);
});
