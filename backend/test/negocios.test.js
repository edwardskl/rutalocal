import { test, before, after } from 'node:test';
import assert from 'node:assert/strict';
import { iniciarServidor } from './ayuda.js';

let api;
let dueno;
let otro;
before(async () => {
  api = await iniciarServidor();
  dueno = await api.registrar('dueno@test.com');
  otro = await api.registrar('otro@test.com');
});
after(() => api.cerrar());

const nuevo = { nombre: 'Panadería Sol', categoria: 'tienda', lat: 19.43, lng: -99.13 };

test('GET /health responde 200 y headers propios', async () => {
  const r = await api.pedir('/health');
  assert.equal(r.status, 200);
  assert.equal(r.body.ok, true);
  assert.equal(r.headers.get('x-app'), 'RutaLocal');
  assert.equal(r.headers.get('x-powered-by'), null);
});

test('una ruta /api inexistente da 404', async () => {
  assert.equal((await api.pedir('/api/no-existe')).status, 404);
});

test('crear un negocio sin sesión da 401', async () => {
  assert.equal((await api.pedir('/api/negocios', { method: 'POST', body: nuevo })).status, 401);
});

test('crear con datos inválidos da 400', async () => {
  const r = await api.pedir('/api/negocios', { method: 'POST', body: { nombre: 'X' }, cookie: dueno.cookie });
  assert.equal(r.status, 400);
  assert.match(r.body.error, /nombre/);
});

test('JSON mal formado da 400', async () => {
  const r = await api.pedir('/api/negocios', { method: 'POST', body: '{malo', cookie: dueno.cookie, headers: { 'Content-Type': 'application/json' } });
  assert.equal(r.status, 400);
});

test('crear, leer y editar un negocio', async () => {
  const creado = await api.pedir('/api/negocios', { method: 'POST', body: nuevo, cookie: dueno.cookie });
  assert.equal(creado.status, 201);
  assert.equal(creado.headers.get('location'), `/api/negocios/${creado.body.id}`);
  assert.equal(creado.body.usuario_id, dueno.usuario.id);
  assert.equal(creado.body.destacado, false);

  const leido = await api.pedir(`/api/negocios/${creado.body.id}`);
  assert.equal(leido.status, 200);
  assert.equal(leido.body.nombre, 'Panadería Sol');

  const editado = await api.pedir(`/api/negocios/${creado.body.id}`, {
    method: 'PUT',
    body: { nombre: 'Panadería Sol y Luna' },
    cookie: dueno.cookie,
  });
  assert.equal(editado.status, 200);
  assert.equal(editado.body.nombre, 'Panadería Sol y Luna');
  assert.equal(editado.body.lat, 19.43); // lo que no mandas, no cambia
});

test('editar el negocio de otra persona da 403', async () => {
  const creado = await api.pedir('/api/negocios', { method: 'POST', body: nuevo, cookie: dueno.cookie });
  const r = await api.pedir(`/api/negocios/${creado.body.id}`, { method: 'PUT', body: { nombre: 'Robado' }, cookie: otro.cookie });
  assert.equal(r.status, 403);
});

test('un id que no existe da 404', async () => {
  assert.equal((await api.pedir('/api/negocios/99999')).status, 404);
  assert.equal((await api.pedir('/api/negocios/abc')).status, 404);
});

test('la lista manda ETag y responde 304 si no cambió', async () => {
  const primera = await api.pedir('/api/negocios');
  assert.equal(primera.status, 200);
  assert.equal(primera.headers.get('cache-control'), 'no-cache');
  const etag = primera.headers.get('etag');
  assert.ok(etag);

  // Ojo: fetch() le agrega 'Cache-Control: no-cache' a las peticiones con If-None-Match y Express
  // entonces siempre responde completo. El navegador no hace eso; aquí lo imitamos con max-age=0.
  const segunda = await api.pedir('/api/negocios', { headers: { 'If-None-Match': etag, 'Cache-Control': 'max-age=0' } });
  assert.equal(segunda.status, 304);
});

test('filtrar por categoría', async () => {
  const r = await api.pedir('/api/negocios?categoria=tienda');
  assert.ok(r.body.length > 0);
  assert.ok(r.body.every((n) => n.categoria === 'tienda'));
  assert.equal((await api.pedir('/api/negocios?categoria=inventada')).status, 400);
});

test('/cerca ordena por distancia', async () => {
  await api.pedir('/api/negocios', { method: 'POST', body: { nombre: 'Lejos', lat: 19.5, lng: -99.2 }, cookie: dueno.cookie });
  await api.pedir('/api/negocios', { method: 'POST', body: { nombre: 'Cerquita', lat: 19.4301, lng: -99.1301 }, cookie: dueno.cookie });
  const r = await api.pedir('/api/negocios/cerca?lat=19.4301&lng=-99.1301&km=50');
  assert.equal(r.status, 200);
  assert.equal(r.body[0].nombre, 'Cerquita');
  const distancias = r.body.map((n) => n.distancia_km);
  assert.deepEqual(distancias, [...distancias].sort((a, b) => a - b));
});

test('/mios solo devuelve mis negocios', async () => {
  const r = await api.pedir('/api/negocios/mios', { cookie: otro.cookie });
  assert.equal(r.status, 200);
  assert.deepEqual(r.body, []);
});

test('reseñas sin MongoDB configurado responden 503', async () => {
  assert.equal((await api.pedir('/api/negocios/1/resenas')).status, 503);
});

// ───── EJERCICIOS ─────
// Un test "todo" puede fallar sin romper la suite. Cuando termines el ejercicio,
// borra la opción { todo: ... } para que cuente como un test normal.

test('DELETE /api/negocios/:id borra y responde 204', { todo: 'EJERCICIO Fase 2: implementa DELETE' }, async () => {
  const creado = await api.pedir('/api/negocios', { method: 'POST', body: nuevo, cookie: dueno.cookie });
  const url = `/api/negocios/${creado.body.id}`;
  assert.equal((await api.pedir(url, { method: 'DELETE', cookie: otro.cookie })).status, 403);
  assert.equal((await api.pedir(url, { method: 'DELETE', cookie: dueno.cookie })).status, 204);
  assert.equal((await api.pedir(url)).status, 404);
  const lista = await api.pedir('/api/negocios');
  assert.ok(!lista.body.some((n) => n.id === creado.body.id), 'sigue apareciendo en la lista (¿y la caché?)');
});

test('editar un negocio se ve de inmediato en la lista', { todo: 'EJERCICIO Fase 5: invalida la caché en PUT' }, async () => {
  const creado = await api.pedir('/api/negocios', { method: 'POST', body: nuevo, cookie: dueno.cookie });
  await api.pedir('/api/negocios'); // la lista queda en caché
  await api.pedir(`/api/negocios/${creado.body.id}`, { method: 'PUT', body: { nombre: 'Nombre Nuevo' }, cookie: dueno.cookie });
  const lista = await api.pedir('/api/negocios');
  assert.equal(lista.body.find((n) => n.id === creado.body.id).nombre, 'Nombre Nuevo');
});
