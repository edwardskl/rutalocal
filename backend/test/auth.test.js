import { test, before, after } from 'node:test';
import assert from 'node:assert/strict';
import { iniciarServidor } from './ayuda.js';

let api;
before(async () => (api = await iniciarServidor()));
after(() => api.cerrar());

test('registro: 201, cookie httpOnly y nunca devuelve la contraseña', async () => {
  const r = await api.pedir('/api/auth/registro', {
    method: 'POST',
    body: { email: 'Ana@Test.com', password: 'contrasena123', idioma: 'en' },
  });
  assert.equal(r.status, 201);
  assert.equal(r.body.email, 'ana@test.com'); // se guarda en minúsculas
  assert.equal(r.body.password_hash, undefined);
  const cookie = r.headers.get('set-cookie');
  assert.match(cookie, /^sesion=/);
  assert.match(cookie, /HttpOnly/i);
  assert.match(cookie, /SameSite=Lax/i);
});

test('registro: encola el correo de bienvenida en su idioma', async () => {
  const { rows } = await api.db.query(`SELECT payload FROM trabajos WHERE tipo = 'enviar_correo'`);
  const correo = rows.find((r) => r.payload.para === 'ana@test.com');
  assert.equal(correo.payload.plantilla, 'bienvenida');
  assert.equal(correo.payload.idioma, 'en');
});

test('registro duplicado da 409', async () => {
  const r = await api.pedir('/api/auth/registro', { method: 'POST', body: { email: 'ana@test.com', password: 'otra12345' } });
  assert.equal(r.status, 409);
});

test('registro con contraseña corta da 400', async () => {
  const r = await api.pedir('/api/auth/registro', { method: 'POST', body: { email: 'b@test.com', password: '123' } });
  assert.equal(r.status, 400);
});

test('login incorrecto da 401 con el mismo mensaje exista o no el correo', async () => {
  const malPassword = await api.pedir('/api/auth/login', { method: 'POST', body: { email: 'ana@test.com', password: 'nop' } });
  const noExiste = await api.pedir('/api/auth/login', { method: 'POST', body: { email: 'nadie@test.com', password: 'nop' } });
  assert.equal(malPassword.status, 401);
  assert.equal(noExiste.status, 401);
  assert.equal(malPassword.body.error, noExiste.body.error);
});

test('login correcto → /yo → logout', async () => {
  const login = await api.pedir('/api/auth/login', { method: 'POST', body: { email: 'ana@test.com', password: 'contrasena123' } });
  assert.equal(login.status, 200);
  const cookie = login.headers.get('set-cookie').split(';')[0];

  const yo = await api.pedir('/api/auth/yo', { cookie });
  assert.equal(yo.status, 200);
  assert.equal(yo.body.email, 'ana@test.com');

  const logout = await api.pedir('/api/auth/logout', { method: 'POST', cookie });
  assert.equal(logout.status, 204);
  assert.match(logout.headers.get('set-cookie'), /sesion=;/);
});

test('/yo sin cookie da 401, y con cookie alterada también', async () => {
  assert.equal((await api.pedir('/api/auth/yo')).status, 401);
  assert.equal((await api.pedir('/api/auth/yo', { cookie: 'sesion=token.falso.123' })).status, 401);
});

test('PATCH /yo cambia el idioma', async () => {
  const { cookie } = await api.registrar('carlos@test.com');
  const r = await api.pedir('/api/auth/yo', { method: 'PATCH', body: { idioma: 'en' }, cookie });
  assert.equal(r.status, 200);
  assert.equal(r.body.idioma, 'en');
});

test('/admin: 401 sin sesión, 403 si no eres admin, 200 si lo eres', async () => {
  assert.equal((await api.pedir('/admin')).status, 401);
  const { cookie } = await api.registrar('jefa@test.com');
  assert.equal((await api.pedir('/admin', { cookie })).status, 403);

  await api.db.query(`UPDATE usuarios SET rol = 'admin' WHERE email = 'jefa@test.com'`);
  const login = await api.pedir('/api/auth/login', { method: 'POST', body: { email: 'jefa@test.com', password: 'contrasena123' } });
  const cookieAdmin = login.headers.get('set-cookie').split(';')[0];
  const panel = await api.pedir('/admin', { cookie: cookieAdmin });
  assert.equal(panel.status, 200);
  assert.match(panel.body, /hx-get="\/admin\/filas"/);
});
